import { prisma } from './prisma';

export interface UserQuota {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
}

export class QuotaManager {
  /**
   * Get storage quota for a user based on their role and subscription
   */
  static async getUserQuota(userId: string): Promise<UserQuota> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        subscriptionType: true,
        subscriptionEnd: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate quota limit based on role and subscription
    const limit = this.calculateQuotaLimit(user);

    // Calculate used storage
    const [notesUsage, pastQuestionsUsage] = await Promise.all([
      this.getNotesUsage(userId),
      this.getPastQuestionsUsage(userId),
    ]);

    const used = notesUsage + pastQuestionsUsage;
    const remaining = Math.max(0, limit - used);
    const percentage = limit > 0 ? (used / limit) * 100 : 0;

    return {
      used,
      limit,
      remaining,
      percentage,
    };
  }

  /**
   * Check if user can upload a file of given size
   */
  static async canUploadFile(userId: string, fileSize: number): Promise<boolean> {
    const quota = await this.getUserQuota(userId);
    return quota.remaining >= fileSize;
  }

  /**
   * Calculate quota limit based on user role and subscription
   */
  private static calculateQuotaLimit(user: {
    role: string;
    subscriptionType: string | null;
    subscriptionEnd: Date | null;
  }): number {
    // Base quotas in bytes
    const baseQuotas = {
      STUDENT: 50 * 1024 * 1024,      // 50MB
      COURSEREP: 100 * 1024 * 1024,   // 100MB
      FACULTYHEAD: 200 * 1024 * 1024, // 200MB
      DEVELOPER: 500 * 1024 * 1024,   // 500MB
    };

    let limit = baseQuotas[user.role as keyof typeof baseQuotas] || baseQuotas.STUDENT;

    // Boost for premium subscriptions
    if (user.subscriptionType === 'PRIME' && user.subscriptionEnd && user.subscriptionEnd > new Date()) {
      limit *= 2; // Double quota for active prime subscriptions
    }

    return limit;
  }

  /**
   * Get total storage used by user's notes
   */
  private static async getNotesUsage(userId: string): Promise<number> {
    const result = await prisma.note.aggregate({
      where: { uploaderId: userId },
      _sum: { fileSize: true },
    });
    return result._sum.fileSize || 0;
  }

  /**
   * Get total storage used by user's past questions
   */
  private static async getPastQuestionsUsage(userId: string): Promise<number> {
    const result = await prisma.pastQuestion.aggregate({
      where: { uploadedBy: userId },
      _sum: { fileSize: true },
    });
    return result._sum.fileSize || 0;
  }

  /**
   * Get storage usage breakdown
   */
  static async getUsageBreakdown(userId: string): Promise<{
    notes: number;
    pastQuestions: number;
    total: number;
  }> {
    const [notesUsage, pastQuestionsUsage] = await Promise.all([
      this.getNotesUsage(userId),
      this.getPastQuestionsUsage(userId),
    ]);

    return {
      notes: notesUsage,
      pastQuestions: pastQuestionsUsage,
      total: notesUsage + pastQuestionsUsage,
    };
  }

  /**
   * Clean up orphaned files (files not referenced in database)
   */
  static async cleanupOrphanedFiles(): Promise<{ deleted: number; errors: number }> {
    // This would require listing all files in storage and comparing with database
    // Implementation depends on storage provider
    // For now, return placeholder
    return { deleted: 0, errors: 0 };
  }
}