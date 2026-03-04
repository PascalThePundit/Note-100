import { faker } from '@faker-js/faker'

// Test data factories for consistent test data

export const createMockUser = (overrides = {}) => ({
  id: faker.string.uuid(),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  password: faker.internet.password(),
  role: 'STUDENT' as const,
  department: faker.commerce.department(),
  faculty: faker.commerce.department(),
  repCode: null,
  facultyCode: null,
  isVerified: true,
  deviceId: faker.string.uuid(),
  deviceLocked: false,
  subscriptionType: null,
  subscriptionEnd: null,
  aiCredits: 100,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

export const createMockNote = (overrides = {}) => ({
  id: faker.string.uuid(),
  title: faker.lorem.sentence(),
  courseCode: faker.string.alphanumeric(6).toUpperCase(),
  faculty: faker.commerce.department(),
  department: faker.commerce.department(),
  uploaderId: faker.string.uuid(),
  uploaderRole: 'STUDENT' as const,
  fileUrl: `https://example.com/files/${faker.string.uuid()}.pdf`,
  fileSize: faker.number.int({ min: 1000, max: 5000000 }),
  fileType: 'application/pdf',
  originalName: faker.system.fileName(),
  approved: faker.datatype.boolean(),
  createdAt: faker.date.recent(),
  updatedAt: faker.date.recent(),
  ...overrides,
})

export const createMockPastQuestion = (overrides = {}) => ({
  id: faker.string.uuid(),
  title: faker.lorem.sentence(),
  courseCode: faker.string.alphanumeric(6).toUpperCase(),
  courseTitle: faker.lorem.words(3),
  uploadedBy: faker.string.uuid(),
  fileUrl: `https://example.com/files/${faker.string.uuid()}.pdf`,
  fileSize: faker.number.int({ min: 1000, max: 5000000 }),
  fileType: 'application/pdf',
  originalName: faker.system.fileName(),
  department: faker.commerce.department(),
  faculty: faker.commerce.department(),
  semester: faker.helpers.arrayElement(['First', 'Second']),
  session: `${faker.date.past().getFullYear()}/${faker.date.past().getFullYear() + 1}`,
  aiAnalysis: faker.lorem.paragraph(),
  approved: faker.datatype.boolean(),
  createdAt: faker.date.recent(),
  updatedAt: faker.date.recent(),
  ...overrides,
})

export const createMockPost = (overrides = {}) => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  department: faker.commerce.department(),
  faculty: faker.commerce.department(),
  content: faker.lorem.paragraph(),
  imageUrl: faker.datatype.boolean() ? faker.image.url() : null,
  pinned: faker.datatype.boolean(),
  createdAt: faker.date.recent(),
  updatedAt: faker.date.recent(),
  ...overrides,
})

export const createMockPayment = (overrides = {}) => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  amount: faker.number.float({ min: 1000, max: 10000 }),
  type: faker.helpers.arrayElement(['STANDARD', 'PRIME']),
  reference: faker.string.alphanumeric(10).toUpperCase(),
  status: faker.helpers.arrayElement(['PENDING', 'SUCCESS', 'FAILED']),
  createdAt: faker.date.recent(),
  updatedAt: faker.date.recent(),
  ...overrides,
})

// Test fixtures - predefined data for specific test scenarios
export const testFixtures = {
  adminUser: createMockUser({
    id: 'admin-user-id',
    email: 'admin@note100.test',
    name: 'Admin User',
    role: 'DEVELOPER',
    isVerified: true,
  }),

  regularUser: createMockUser({
    id: 'regular-user-id',
    email: 'user@note100.test',
    name: 'Regular User',
    role: 'STUDENT',
    isVerified: true,
  }),

  primeUser: createMockUser({
    id: 'prime-user-id',
    email: 'prime@note100.test',
    name: 'Prime User',
    role: 'STUDENT',
    subscriptionType: 'PRIME',
    subscriptionEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    isVerified: true,
  }),

  approvedNote: createMockNote({
    id: 'approved-note-id',
    uploaderId: 'regular-user-id',
    approved: true,
  }),

  pendingNote: createMockNote({
    id: 'pending-note-id',
    uploaderId: 'regular-user-id',
    approved: false,
  }),

  approvedPastQuestion: createMockPastQuestion({
    id: 'approved-pq-id',
    uploadedBy: 'regular-user-id',
    approved: true,
  }),

  pendingPastQuestion: createMockPastQuestion({
    id: 'pending-pq-id',
    uploadedBy: 'regular-user-id',
    approved: false,
  }),
}

// Utility functions for test setup
export const createMultipleUsers = (count: number, overrides = {}) =>
  Array.from({ length: count }, () => createMockUser(overrides))

export const createMultipleNotes = (count: number, overrides = {}) =>
  Array.from({ length: count }, () => createMockNote(overrides))

export const createMultiplePastQuestions = (count: number, overrides = {}) =>
  Array.from({ length: count }, () => createMockPastQuestion(overrides))

// Mock API responses
export const mockApiResponses = {
  loginSuccess: {
    user: testFixtures.regularUser,
    token: 'mock-jwt-token',
  },

  loginError: {
    error: 'Invalid credentials',
  },

  uploadSuccess: {
    success: true,
    fileUrl: 'https://example.com/files/mock-file.pdf',
  },

  uploadError: {
    error: 'Upload failed',
  },

  quotaExceeded: {
    error: 'Storage quota exceeded',
    quota: {
      used: 50000000,
      limit: 50000000,
      remaining: 0,
      percentage: 100,
    },
  },
}

// Test database helpers
export const mockPrismaClient = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  note: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    aggregate: jest.fn(),
  },
  pastQuestion: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    aggregate: jest.fn(),
  },
}