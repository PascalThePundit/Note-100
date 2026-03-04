import { QuotaManager } from '@/lib/quotaManager'
import { mockPrismaClient } from '@/__tests__/factories'

// Mock prisma
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaClient,
}));

describe('QuotaManager', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('calculateQuotaLimit', () => {
    it('should return correct quota for STUDENT role', () => {
      const user = {
        role: 'STUDENT' as const,
        subscriptionType: null,
        subscriptionEnd: null,
      }

      const limit = (QuotaManager as any).calculateQuotaLimit(user)
      expect(limit).toBe(50 * 1024 * 1024) // 50MB
    })

    it('should return correct quota for COURSEREP role', () => {
      const user = {
        role: 'COURSEREP' as const,
        subscriptionType: null,
        subscriptionEnd: null,
      }

      const limit = (QuotaManager as any).calculateQuotaLimit(user)
      expect(limit).toBe(100 * 1024 * 1024) // 100MB
    })

    it('should return correct quota for FACULTYHEAD role', () => {
      const user = {
        role: 'FACULTYHEAD' as const,
        subscriptionType: null,
        subscriptionEnd: null,
      }

      const limit = (QuotaManager as any).calculateQuotaLimit(user)
      expect(limit).toBe(200 * 1024 * 1024) // 200MB
    })

    it('should return correct quota for DEVELOPER role', () => {
      const user = {
        role: 'DEVELOPER' as const,
        subscriptionType: null,
        subscriptionEnd: null,
      }

      const limit = (QuotaManager as any).calculateQuotaLimit(user)
      expect(limit).toBe(500 * 1024 * 1024) // 500MB
    })

    it('should double quota for PRIME subscription', () => {
      const user = {
        role: 'STUDENT' as const,
        subscriptionType: 'PRIME' as const,
        subscriptionEnd: new Date(Date.now() + 86400000), // Future date
      }

      const limit = (QuotaManager as any).calculateQuotaLimit(user)
      expect(limit).toBe(100 * 1024 * 1024) // 100MB (doubled)
    })

    it('should not double quota for expired PRIME subscription', () => {
      const user = {
        role: 'STUDENT' as const,
        subscriptionType: 'PRIME' as const,
        subscriptionEnd: new Date(Date.now() - 86400000), // Past date
      }

      const limit = (QuotaManager as any).calculateQuotaLimit(user)
      expect(limit).toBe(50 * 1024 * 1024) // 50MB (not doubled)
    })
  })

  describe('canUploadFile', () => {
    it('should return true when user has sufficient quota', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'user-id',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
      })

      mockPrismaClient.note.aggregate.mockResolvedValue({ _sum: { fileSize: 0 } })
      mockPrismaClient.pastQuestion.aggregate.mockResolvedValue({ _sum: { fileSize: 0 } })

      const result = await QuotaManager.canUploadFile('user-id', 1024)
      expect(result).toBe(true)
    })

    it('should return false when user exceeds quota', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'user-id',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
      })

      // Mock user has used almost all quota
      mockPrismaClient.note.aggregate.mockResolvedValue({ _sum: { fileSize: 49 * 1024 * 1024 } })
      mockPrismaClient.pastQuestion.aggregate.mockResolvedValue({ _sum: { fileSize: 1024 * 1024 } })

      const result = await QuotaManager.canUploadFile('user-id', 1024 * 1024) // Try to upload 1MB
      expect(result).toBe(false)
    })

    it('should throw error for non-existent user', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue(null)

      await expect(QuotaManager.canUploadFile('non-existent', 1024)).rejects.toThrow('User not found')
    })
  })

  describe('getUserQuota', () => {
    it('should return correct quota information', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue({
        id: 'user-id',
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
      })

      mockPrismaClient.note.aggregate.mockResolvedValue({ _sum: { fileSize: 10 * 1024 * 1024 } })
      mockPrismaClient.pastQuestion.aggregate.mockResolvedValue({ _sum: { fileSize: 5 * 1024 * 1024 } })

      const quota = await QuotaManager.getUserQuota('user-id')

      expect(quota.used).toBe(15 * 1024 * 1024)
      expect(quota.limit).toBe(50 * 1024 * 1024)
      expect(quota.remaining).toBe(35 * 1024 * 1024)
      expect(quota.percentage).toBe(30)
    })
  })
})