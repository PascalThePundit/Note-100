import { FileAccessControl } from '@/lib/fileAccessControl'
import { mockPrismaClient } from '@/__tests__/factories'

// Mock prisma
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaClient,
}));

describe('FileAccessControl', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('canAccessFile', () => {
    it('should allow DEVELOPER full access', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'dev-user',
        role: 'DEVELOPER',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'dev-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(true)
      // Should not query file details for admin users
      expect(mockPrismaClient.note.findUnique).not.toHaveBeenCalled()
    })

    it('should allow FACULTYHEAD full access', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'faculty-user',
        role: 'FACULTYHEAD',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'faculty-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(true)
    })

    it('should allow owners to access their own files', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'owner-user',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'CS',
        faculty: 'Science',
      })

      mockPrismaClient.note.findUnique.mockResolvedValue({
        uploaderId: 'owner-user', // Same as userId
        uploaderRole: 'STUDENT',
        approved: false,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'owner-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(true)
    })

    it('should deny access to unapproved files for free users from different department', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'free-user',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'Math',
        faculty: 'Science',
      })

      mockPrismaClient.note.findUnique.mockResolvedValue({
        uploaderId: 'other-user',
        uploaderRole: 'STUDENT',
        approved: false,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'free-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(false)
    })

    it('should allow PRIME users to access approved files from any department', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'prime-user',
        role: 'STUDENT',
        subscriptionType: 'PRIME',
        subscriptionEnd: new Date(Date.now() + 86400000), // Future date
        department: 'Math',
        faculty: 'Science',
      })

      mockPrismaClient.note.findUnique.mockResolvedValue({
        uploaderId: 'other-user',
        uploaderRole: 'STUDENT',
        approved: true,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'prime-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(true)
    })

    it('should allow free users to access approved files from same department', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'free-user',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'CS',
        faculty: 'Science',
      })

      mockPrismaClient.note.findUnique.mockResolvedValue({
        uploaderId: 'other-user',
        uploaderRole: 'STUDENT',
        approved: true,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'free-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(true)
    })

    it('should deny delete access to non-owners', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'non-owner',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'CS',
        faculty: 'Science',
      })

      mockPrismaClient.note.findUnique.mockResolvedValue({
        uploaderId: 'owner-user',
        uploaderRole: 'STUDENT',
        approved: true,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'non-owner',
        fileId: 'file-id',
        fileType: 'note',
        action: 'delete',
      })

      expect(result).toBe(false)
    })

    it('should allow owners to delete their own files', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'owner-user',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
        department: 'CS',
        faculty: 'Science',
      })

      mockPrismaClient.note.findUnique.mockResolvedValue({
        uploaderId: 'owner-user',
        uploaderRole: 'STUDENT',
        approved: true,
        department: 'CS',
        faculty: 'Science',
      })

      const result = await FileAccessControl.canAccessFile({
        userId: 'owner-user',
        fileId: 'file-id',
        fileType: 'note',
        action: 'delete',
      })

      expect(result).toBe(true)
    })

    it('should return false for non-existent user', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue(null)

      const result = await FileAccessControl.canAccessFile({
        userId: 'non-existent',
        fileId: 'file-id',
        fileType: 'note',
        action: 'read',
      })

      expect(result).toBe(false)
    })
  })

  describe('canUploadFile', () => {
    it('should allow verified users to upload', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'verified-user',
        role: 'STUDENT',
        isVerified: true,
      })

      const result = await FileAccessControl.canUploadFile('verified-user', 'note')
      expect(result).toBe(true)
    })

    it('should deny upload for unverified users', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'unverified-user',
        role: 'STUDENT',
        isVerified: false,
      })

      const result = await FileAccessControl.canUploadFile('unverified-user', 'note')
      expect(result).toBe(false)
    })

    it('should deny upload for non-existent users', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue(null)

      const result = await FileAccessControl.canUploadFile('non-existent', 'note')
      expect(result).toBe(false)
    })
  })

  describe('canModerateFiles', () => {
    it('should allow DEVELOPER to moderate', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'dev-user',
        role: 'DEVELOPER',
      })

      const result = await FileAccessControl.canModerateFiles('dev-user')
      expect(result).toBe(true)
    })

    it('should allow FACULTYHEAD to moderate', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'faculty-user',
        role: 'FACULTYHEAD',
      })

      const result = await FileAccessControl.canModerateFiles('faculty-user')
      expect(result).toBe(true)
    })

    it('should deny moderation for regular users', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'student-user',
        role: 'STUDENT',
      })

      const result = await FileAccessControl.canModerateFiles('student-user')
      expect(result).toBe(false)
    })
  })
})