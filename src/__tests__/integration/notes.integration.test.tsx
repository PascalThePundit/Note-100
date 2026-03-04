import { rest } from 'msw'
import { setupServer } from 'msw/node'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NoteUploadForm } from '@/components/NoteUploadForm'

// Mock API responses
const server = setupServer(
  rest.post('/api/upload/note', (req, res, ctx) => {
    return res(ctx.json({
      success: true,
      note: {
        id: 'note-123',
        title: 'Test Note',
        courseCode: 'CS101',
        fileUrl: 'https://example.com/files/test.pdf',
      },
    }))
  }),

  rest.get('/api/user/quota', (req, res, ctx) => {
    return res(ctx.json({
      used: 10 * 1024 * 1024, // 10MB
      limit: 50 * 1024 * 1024, // 50MB
      remaining: 40 * 1024 * 1024, // 40MB
      percentage: 20,
    }))
  }),

  rest.get('/api/notes', (req, res, ctx) => {
    return res(ctx.json({
      notes: [
        {
          id: 'note-1',
          title: 'Sample Note',
          courseCode: 'CS101',
          faculty: 'Science',
          department: 'Computer Science',
          approved: true,
        },
      ],
    }))
  }),
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('NoteUploadForm Integration', () => {
  it('should upload note successfully', async () => {
    const user = userEvent.setup()

    render(<NoteUploadForm />)

    // Fill form
    await user.type(screen.getByLabelText(/title/i), 'Test Note')
    await user.type(screen.getByLabelText(/course code/i), 'CS101')
    await user.selectOptions(screen.getByLabelText(/faculty/i), 'Science')
    await user.selectOptions(screen.getByLabelText(/department/i), 'Computer Science')

    // Mock file upload
    const fileInput = screen.getByLabelText(/file/i)
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    await user.upload(fileInput, file)

    // Submit form
    await user.click(screen.getByRole('button', { name: /upload/i }))

    // Should show success message
    await waitFor(() => {
      expect(screen.getByText('Note uploaded successfully!')).toBeInTheDocument()
    })
  })

  it('should show quota information', async () => {
    render(<NoteUploadForm />)

    // Should display quota information
    await waitFor(() => {
      expect(screen.getByText(/10 MB used/i)).toBeInTheDocument()
      expect(screen.getByText(/50 MB limit/i)).toBeInTheDocument()
    })
  })

  it('should handle upload errors', async () => {
    server.use(
      rest.post('/api/upload/note', (req, res, ctx) => {
        return res(ctx.status(400), ctx.json({ error: 'File too large' }))
      })
    )

    const user = userEvent.setup()
    render(<NoteUploadForm />)

    // Fill and submit form
    await user.type(screen.getByLabelText(/title/i), 'Test Note')
    await user.type(screen.getByLabelText(/course code/i), 'CS101')
    await user.selectOptions(screen.getByLabelText(/faculty/i), 'Science')
    await user.selectOptions(screen.getByLabelText(/department/i), 'Computer Science')

    const fileInput = screen.getByLabelText(/file/i)
    const file = new File(['test'], 'test.pdf')
    await user.upload(fileInput, file)

    await user.click(screen.getByRole('button', { name: /upload/i }))

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText('File too large')).toBeInTheDocument()
    })
  })

  it('should validate file types', async () => {
    const user = userEvent.setup()
    render(<NoteUploadForm />)

    const fileInput = screen.getByLabelText(/file/i)
    const invalidFile = new File(['test'], 'test.exe', { type: 'application/x-msdownload' })
    await user.upload(fileInput, invalidFile)

    // Should show validation error
    expect(screen.getByText(/file type not allowed/i)).toBeInTheDocument()
  })
})

describe('Notes List Integration', () => {
  it('should load and display notes', async () => {
    render(<NotesList />)

    // Should show loading initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument()

    // Should display notes after loading
    await waitFor(() => {
      expect(screen.getByText('Sample Note')).toBeInTheDocument()
      expect(screen.getByText('CS101')).toBeInTheDocument()
    })
  })

  it('should handle API errors', async () => {
    server.use(
      rest.get('/api/notes', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }))
      })
    )

    render(<NotesList />)

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/failed to load notes/i)).toBeInTheDocument()
    })
  })
})