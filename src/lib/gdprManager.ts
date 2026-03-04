import { prisma } from './prisma';
import { storageService } from './storage';

export class GDPRManager {
  /**
   * Delete all user data (GDPR right to erasure)
   */
  static async deleteUserData(userId: string): Promise<{
    success: boolean;
    deletedFiles: number;
    errors: string[];
  }> {
    const errors: string[] = [];
    let deletedFiles = 0;

    try {
      // Get all user's files before deletion
      const [notes, pastQuestions] = await Promise.all([
        prisma.note.findMany({
          where: { uploaderId: userId },
          select: { id: true, fileUrl: true },
        }),
        prisma.pastQuestion.findMany({
          where: { uploadedBy: userId },
          select: { id: true, fileUrl: true },
        }),
      ]);

      // Delete files from storage
      const allFiles = [...notes, ...pastQuestions];
      for (const file of allFiles) {
        if (file.fileUrl) {
          try {
            await storageService.deleteFile(file.fileUrl);
            deletedFiles++;
          } catch (error) {
            errors.push(`Failed to delete file ${file.id}: ${error}`);
          }
        }
      }

      // Delete user data from database (cascade delete should handle most relations)
      await prisma.user.delete({
        where: { id: userId },
      });

      return {
        success: true,
        deletedFiles,
        errors,
      };
    } catch (error) {
      errors.push(`Database deletion failed: ${error}`);
      return {
        success: false,
        deletedFiles,
        errors,
      };
    }
  }

  /**
   * Export user data (GDPR right to data portability)
   */
  static async exportUserData(userId: string): Promise<{
    success: boolean;
    data?: any;
    error?: string;
  }> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          notes: {
            include: {
              _count: true,
            },
          },
          posts: true,
          comments: true,
          reactions: true,
          aiUsage: true,
          payments: true,
          subscriptions: true,
        },
      });

      if (!user) {
        return {
          success: false,
          error: 'User not found',
        };
      }

      // Remove sensitive data
      const { password, ...safeUser } = user;

      return {
        success: true,
        data: {
          user: safeUser,
          exportDate: new Date().toISOString(),
          dataRetention: 'This data is provided for your records and will be retained according to our privacy policy.',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: `Export failed: ${error}`,
      };
    }
  }

  /**
   * Clean up old files based on retention policy
   */
  static async cleanupOldFiles(): Promise<{
    deleted: number;
    errors: number;
  }> {
    const retentionDays = 365; // 1 year retention
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    let deleted = 0;
    let errors = 0;

    try {
      // Find old unapproved files
      const [oldNotes, oldPastQuestions] = await Promise.all([
        prisma.note.findMany({
          where: {
            approved: false,
            createdAt: {
              lt: cutoffDate,
            },
          },
          select: { id: true, fileUrl: true },
        }),
        prisma.pastQuestion.findMany({
          where: {
            approved: false,
            createdAt: {
              lt: cutoffDate,
            },
          },
          select: { id: true, fileUrl: true },
        }),
      ]);

      const oldFiles = [...oldNotes, ...oldPastQuestions];

      for (const file of oldFiles) {
        try {
          if (file.fileUrl) {
            await storageService.deleteFile(file.fileUrl);
          }

          // Delete from database
          if (oldNotes.some(n => n.id === file.id)) {
            await prisma.note.delete({ where: { id: file.id } });
          } else {
            await prisma.pastQuestion.delete({ where: { id: file.id } });
          }

          deleted++;
        } catch (error) {
          console.error(`Failed to delete old file ${file.id}:`, error);
          errors++;
        }
      }

      return { deleted, errors };
    } catch (error) {
      console.error('Cleanup failed:', error);
      return { deleted, errors: errors + 1 };
    }
  }

  /**
   * Anonymize user data (for analytics/research purposes)
   */
  static async anonymizeUserData(userId: string): Promise<boolean> {
    try {
      // Remove personally identifiable information
      await prisma.user.update({
        where: { id: userId },
        data: {
          email: `anonymous_${userId}@deleted.local`,
          name: 'Anonymous User',
          department: null,
          faculty: null,
          deviceId: null,
        },
      });

      // Anonymize AI usage data
      await prisma.aiUsage.updateMany({
        where: { userId },
        data: {
          prompt: '[REDACTED]',
          response: '[REDACTED]',
        },
      });

      return true;
    } catch (error) {
      console.error('Anonymization failed:', error);
      return false;
    }
  }

  /**
   * Get data retention statistics
   */
  static async getRetentionStats(): Promise<{
    totalUsers: number;
    totalFiles: number;
    oldUnapprovedFiles: number;
    storageUsed: number;
  }> {
    const [
      totalUsers,
      totalNotes,
      totalPastQuestions,
      oldNotes,
      oldPastQuestions,
      notesStorage,
      pqStorage,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.note.count(),
      prisma.pastQuestion.count(),
      prisma.note.count({
        where: {
          approved: false,
          createdAt: { lt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
        },
      }),
      prisma.pastQuestion.count({
        where: {
          approved: false,
          createdAt: { lt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
        },
      }),
      prisma.note.aggregate({ _sum: { fileSize: true } }),
      prisma.pastQuestion.aggregate({ _sum: { fileSize: true } }),
    ]);

    return {
      totalUsers,
      totalFiles: totalNotes + totalPastQuestions,
      oldUnapprovedFiles: oldNotes + oldPastQuestions,
      storageUsed: (notesStorage._sum.fileSize || 0) + (pqStorage._sum.fileSize || 0),
    };
  }
}