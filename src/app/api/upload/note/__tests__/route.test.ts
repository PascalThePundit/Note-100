import { POST } from '@/app/api/upload/note/route'
import { mockPrismaClient } from '@/__tests__/factories'

// Mock dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaClient,
}))

jest.mock('@/lib/storage', () => ({
  storageService: require('@/__tests__/factories').mockStorageService,
}))

jest.mock('@/lib/quotaManager', () => ({
  QuotaManager: {
    canUploadFile: jest.fn().mockResolvedValue(true),
  },
}))

jest.mock('@/lib/fileAccessControl', () => ({
  FileAccessControl: {
    canUploadFile: jest.fn().mockResolvedValue(true),
  },
}))

describe('/api/upload/note', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should upload note successfully', async () => {
    const formData = new FormData()
    formData.append('title', 'Test Note')
    formData.append('courseCode', 'CS101')
    formData.append('faculty', 'Science')
    formData.append('department', 'Computer Science')
    formData.append('uploaderId', 'user-id')
    formData.append('uploaderRole', 'STUDENT')

    // Create a mock file
    const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    formData.append('file', mockFile)

    mockPrismaClient.note.create.mockResolvedValue({
      id: 'note-id',
      title: 'Test Note',
      courseCode: 'CS101',
      faculty: 'Science',
      department: 'Computer Science',
      uploaderId: 'user-id',
      uploaderRole: 'STUDENT',
      fileUrl: 'https://example.com/files/test.pdf',
      fileSize: 1024,
      fileType: 'application/pdf',
      originalName: 'test.pdf',
      approved: false,
    })

    const request = {
      formData: () => Promise.resolve(formData),
    } as any

    const response = await POST(request)
    const result = await response.json()

    expect(response.status).toBe(200)
    expect(result.success).toBe(true)
    expect(result.note.title).toBe('Test Note')
    expect(result.fileUrl).toBe('https://example.com/files/test.pdf')
  })

  it('should return error for missing required fields', async () => {
    const formData = new FormData()
    // Missing required fields

    const request = {
      formData: () => Promise.resolve(formData),
    } as any

    const response = await POST(request)
    const result = await response.json()

    expect(response.status).toBe(400)
    expect(result.error).toBe('Missing required fields')
  })

  it('should return error when quota exceeded', async () => {
    const { QuotaManager } = require('@/lib/quotaManager')
    QuotaManager.canUploadFile.mockResolvedValue(false)

    const formData = new FormData()
    formData.append('title', 'Test Note')
    formData.append('courseCode', 'CS101')
    formData.append('faculty', 'Science')
    formData.append('department', 'Computer Science')
    formData.append('uploaderId', 'user-id')
    formData.append('uploaderRole', 'STUDENT')
    formData.append('file', new File(['test'], 'test.pdf'))

    const request = {
      formData: () => Promise.resolve(formData),
    } as any

    const response = await POST(request)
    const result = await response.json()

    expect(response.status).toBe(400)
    expect(result.error).toBe('Storage quota exceeded')
  })

  it('should return error when upload permissions denied', async () => {
    const { FileAccessControl } = require('@/lib/fileAccessControl')
    FileAccessControl.canUploadFile.mockResolvedValue(false)

    const formData = new FormData()
    formData.append('title', 'Test Note')
    formData.append('courseCode', 'CS101')
    formData.append('faculty', 'Science')
    formData.append('department', 'Computer Science')
    formData.append('uploaderId', 'user-id')
    formData.append('uploaderRole', 'STUDENT')
    formData.append('file', new File(['test'], 'test.pdf'))

    const request = {
      formData: () => Promise.resolve(formData),
    } as any

    const response = await POST(request)
    const result = await response.json()

    expect(response.status).toBe(403)
    expect(result.error).toBe('Insufficient permissions to upload files')
  })

  it('should handle upload errors', async () => {
    const { storageService } = require('@/lib/storage')
    storageService.uploadFile.mockRejectedValue(new Error('Upload failed'))

    const formData = new FormData()
    formData.append('title', 'Test Note')
    formData.append('courseCode', 'CS101')
    formData.append('faculty', 'Science')
    formData.append('department', 'Computer Science')
    formData.append('uploaderId', 'user-id')
    formData.append('uploaderRole', 'STUDENT')
    formData.append('file', new File(['test'], 'test.pdf'))

    const request = {
      formData: () => Promise.resolve(formData),
    } as any

    const response = await POST(request)
    const result = await response.json()

    expect(response.status).toBe(500)
    expect(result.error).toContain('Upload failed')
  })
})