import { prisma } from './prisma';

export interface UsageStats {
  totalUsers: number;
  totalFiles: number;
  totalStorage: number;
  averageFileSize: number;
  storageByType: Record<string, number>;
  topUploaders: Array<{
    userId: string;
    name: string;
    filesCount: number;
    totalSize: number;
  }>;
  monthlyGrowth: Array<{
    month: string;
    uploads: number;
    storage: number;
  }>;
}

export interface CostEstimate {
  storageCost: number;
  bandwidthCost: number;
  totalCost: number;
  currency: string;
}

export class UsageTracker {
  /**
   * Get comprehensive usage statistics
   */
  static async getUsageStats(): Promise<UsageStats> {
    const [
      totalUsers,
      totalNotes,
      totalPastQuestions,
      notesStats,
      pastQuestionsStats,
      storageByType,
      topUploaders,
      monthlyGrowth,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.note.count(),
      prisma.pastQuestion.count(),
      this.getNotesStats(),
      this.getPastQuestionsStats(),
      this.getStorageByType(),
      this.getTopUploaders(),
      this.getMonthlyGrowth(),
    ]);

    const totalFiles = totalNotes + totalPastQuestions;
    const totalStorage = notesStats.totalSize + pastQuestionsStats.totalSize;
    const averageFileSize = totalFiles > 0 ? totalStorage / totalFiles : 0;

    return {
      totalUsers,
      totalFiles,
      totalStorage,
      averageFileSize,
      storageByType,
      topUploaders,
      monthlyGrowth,
    };
  }

  /**
   * Estimate monthly costs based on usage
   */
  static async estimateCosts(): Promise<CostEstimate> {
    const stats = await this.getUsageStats();

    // Cost estimates (example rates - adjust based on your provider)
    const storageRatePerGB = 0.02; // $0.02 per GB
    const bandwidthRatePerGB = 0.09; // $0.09 per GB downloaded

    // Estimate bandwidth (assume 3x storage size for downloads)
    const estimatedBandwidthGB = (stats.totalStorage / (1024 * 1024 * 1024)) * 3;

    const storageCost = (stats.totalStorage / (1024 * 1024 * 1024)) * storageRatePerGB;
    const bandwidthCost = estimatedBandwidthGB * bandwidthRatePerGB;
    const totalCost = storageCost + bandwidthCost;

    return {
      storageCost: Math.round(storageCost * 100) / 100,
      bandwidthCost: Math.round(bandwidthCost * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      currency: 'USD',
    };
  }

  /**
   * Get storage usage by file type
   */
  private static async getStorageByType(): Promise<Record<string, number>> {
    const [notesByType, pastQuestionsByType] = await Promise.all([
      prisma.note.groupBy({
        by: ['fileType'],
        _sum: { fileSize: true },
        _count: true,
      }),
      prisma.pastQuestion.groupBy({
        by: ['fileType'],
        _sum: { fileSize: true },
        _count: true,
      }),
    ]);

    const result: Record<string, number> = {};

    [...notesByType, ...pastQuestionsByType].forEach(item => {
      const type = item.fileType || 'unknown';
      result[type] = (result[type] || 0) + (item._sum.fileSize || 0);
    });

    return result;
  }

  /**
   * Get top uploaders by storage usage
   */
  private static async getTopUploaders(): Promise<Array<{
    userId: string;
    name: string;
    filesCount: number;
    totalSize: number;
  }>> {
    const [noteUploaders, pastQuestionUploaders] = await Promise.all([
      prisma.note.groupBy({
        by: ['uploaderId'],
        _sum: { fileSize: true },
        _count: true,
      }),
      prisma.pastQuestion.groupBy({
        by: ['uploadedBy'],
        _sum: { fileSize: true },
        _count: true,
      }),
    ]);

    const uploaderMap = new Map<string, { files: number; size: number }>();

    // Aggregate notes
    noteUploaders.forEach(uploader => {
      const existing = uploaderMap.get(uploader.uploaderId) || { files: 0, size: 0 };
      uploaderMap.set(uploader.uploaderId, {
        files: existing.files + uploader._count,
        size: existing.size + (uploader._sum.fileSize || 0),
      });
    });

    // Aggregate past questions
    pastQuestionUploaders.forEach(uploader => {
      const existing = uploaderMap.get(uploader.uploadedBy) || { files: 0, size: 0 };
      uploaderMap.set(uploader.uploadedBy, {
        files: existing.files + uploader._count,
        size: existing.size + (uploader._sum.fileSize || 0),
      });
    });

    // Get user details and sort
    const topUploaders = [];
    for (const [userId, stats] of uploaderMap.entries()) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true },
      });

      topUploaders.push({
        userId,
        name: user?.name || 'Unknown',
        filesCount: stats.files,
        totalSize: stats.size,
      });
    }

    return topUploaders
      .sort((a, b) => b.totalSize - a.totalSize)
      .slice(0, 10);
  }

  /**
   * Get monthly growth statistics
   */
  private static async getMonthlyGrowth(): Promise<Array<{
    month: string;
    uploads: number;
    storage: number;
  }>> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [noteGrowth, pastQuestionGrowth] = await Promise.all([
      prisma.note.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true, fileSize: true },
      }),
      prisma.pastQuestion.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true, fileSize: true },
      }),
    ]);

    const monthlyData = new Map<string, { uploads: number; storage: number }>();

    [...noteGrowth, ...pastQuestionGrowth].forEach(item => {
      const month = item.createdAt.toISOString().slice(0, 7); // YYYY-MM
      const existing = monthlyData.get(month) || { uploads: 0, storage: 0 };
      monthlyData.set(month, {
        uploads: existing.uploads + 1,
        storage: existing.storage + (item.fileSize || 0),
      });
    });

    return Array.from(monthlyData.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  /**
   * Get notes statistics
   */
  private static async getNotesStats(): Promise<{ count: number; totalSize: number }> {
    const result = await prisma.note.aggregate({
      _count: true,
      _sum: { fileSize: true },
    });

    return {
      count: result._count,
      totalSize: result._sum.fileSize || 0,
    };
  }

  /**
   * Get past questions statistics
   */
  private static async getPastQuestionsStats(): Promise<{ count: number; totalSize: number }> {
    const result = await prisma.pastQuestion.aggregate({
      _count: true,
      _sum: { fileSize: true },
    });

    return {
      count: result._count,
      totalSize: result._sum.fileSize || 0,
    };
  }

  /**
   * Generate usage report
   */
  static async generateReport(): Promise<string> {
    const [stats, costs] = await Promise.all([
      this.getUsageStats(),
      this.estimateCosts(),
    ]);

    const formatBytes = (bytes: number) => {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return `
STORAGE USAGE REPORT
Generated: ${new Date().toISOString()}

SUMMARY
=======
Total Users: ${stats.totalUsers}
Total Files: ${stats.totalFiles}
Total Storage: ${formatBytes(stats.totalStorage)}
Average File Size: ${formatBytes(stats.averageFileSize)}

COST ESTIMATE
=============
Storage Cost: $${costs.storageCost}
Bandwidth Cost: $${costs.bandwidthCost}
Total Monthly Cost: $${costs.totalCost} ${costs.currency}

STORAGE BY TYPE
===============
${Object.entries(stats.storageByType)
  .map(([type, size]) => `${type}: ${formatBytes(size)}`)
  .join('\n')}

TOP UPLOADERS
=============
${stats.topUploaders
  .map((uploader, index) =>
    `${index + 1}. ${uploader.name} (${uploader.userId}): ${uploader.filesCount} files, ${formatBytes(uploader.totalSize)}`
  )
  .join('\n')}

MONTHLY GROWTH
==============
${stats.monthlyGrowth
  .map(month => `${month.month}: ${month.uploads} uploads, ${formatBytes(month.storage)}`)
  .join('\n')}
    `.trim();
  }
}