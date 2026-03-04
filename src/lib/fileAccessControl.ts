import { prisma } from './prisma';

export interface FileAccessRequest {
  userId: string;
  fileId: string;
  fileType: 'note' | 'past-question';
  action: 'read' | 'download' | 'delete';
}

export class FileAccessControl {
  /**
   * Check if user can access a file
   */
  static async canAccessFile(request: FileAccessRequest): Promise<boolean> {
    const { userId, fileId, fileType, action } = request;

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        subscriptionType: true,
        subscriptionEnd: true,
        department: true,
        faculty: true,
      },
    });

    if (!user) {
      return false;
    }

    // Developers and faculty heads have full access
    if (user.role === 'DEVELOPER' || user.role === 'FACULTYHEAD') {
      return true;
    }

    // Get file details
    let file;
    if (fileType === 'note') {
      file = await prisma.note.findUnique({
        where: { id: fileId },
        select: {
          uploaderId: true,
          uploaderRole: true,
          approved: true,
          department: true,
          faculty: true,
        },
      });
    } else {
      file = await prisma.pastQuestion.findUnique({
        where: { id: fileId },
        select: {
          uploadedBy: true,
          approved: true,
          department: true,
          faculty: true,
        },
      });
    }

    if (!file) {
      return false;
    }

    // Users can always access their own files
    const isOwner = fileType === 'note'
      ? file.uploaderId === userId
      : file.uploadedBy === userId;

    if (isOwner) {
      return true;
    }

    // Check subscription for accessing others' files
    const hasActiveSubscription = user.subscriptionType === 'PRIME' &&
                                  user.subscriptionEnd &&
                                  user.subscriptionEnd > new Date();

    // For read/download actions
    if (action === 'read' || action === 'download') {
      // Free users can only access approved files from same department/faculty
      if (!hasActiveSubscription) {
        if (!file.approved) return false;
        if (file.department !== user.department || file.faculty !== user.faculty) {
          return false;
        }
      }
      // Prime users can access all approved files
      return file.approved;
    }

    // For delete action - only owners or admins can delete
    if (action === 'delete') {
      return isOwner || user.role === 'DEVELOPER';
    }

    return false;
  }

  /**
   * Check if user can upload files
   */
  static async canUploadFile(userId: string, fileType: 'note' | 'past-question'): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, isVerified: true },
    });

    if (!user || !user.isVerified) {
      return false;
    }

    // All verified users can upload, but approval depends on role
    return true;
  }

  /**
   * Check if user can moderate files (approve/reject)
   */
  static async canModerateFiles(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    return user?.role === 'DEVELOPER' || user?.role === 'FACULTYHEAD';
  }

  /**
   * Get accessible files for a user
   */
  static async getAccessibleFiles(
    userId: string,
    fileType: 'note' | 'past-question',
    options: {
      department?: string;
      faculty?: string;
      approved?: boolean;
      limit?: number;
      offset?: number;
    } = {}
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        subscriptionType: true,
        subscriptionEnd: true,
        department: true,
        faculty: true,
      },
    });

    if (!user) {
      return [];
    }

    const hasActiveSubscription = user.subscriptionType === 'PRIME' &&
                                  user.subscriptionEnd &&
                                  user.subscriptionEnd > new Date();

    let whereClause: any = {};

    // Filter based on access permissions
    if (!hasActiveSubscription && user.role === 'STUDENT') {
      // Free students can only see approved files from same dept/faculty
      whereClause.approved = true;
      whereClause.department = user.department;
      whereClause.faculty = user.faculty;
    } else if (user.role !== 'DEVELOPER' && user.role !== 'FACULTYHEAD') {
      // Prime users and course reps can see all approved files
      whereClause.approved = true;
    }
    // Admins can see everything

    // Apply additional filters
    if (options.department) whereClause.department = options.department;
    if (options.faculty) whereClause.faculty = options.faculty;
    if (options.approved !== undefined) whereClause.approved = options.approved;

    const model = fileType === 'note' ? prisma.note : prisma.pastQuestion;

    return await model.findMany({
      where: whereClause,
      take: options.limit || 50,
      skip: options.offset || 0,
      orderBy: { createdAt: 'desc' },
    });
  }
}