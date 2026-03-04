import { test, expect } from '@playwright/test'

test.describe('Note Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/dashboard')
  })

  test('should upload a note successfully', async ({ page }) => {
    // Navigate to upload page
    await page.goto('/upload')

    // Select note upload
    await page.click('button[data-type="note"]')

    // Fill upload form
    await page.fill('input[name="title"]', 'Test Note Title')
    await page.fill('input[name="courseCode"]', 'CS101')
    await page.selectOption('select[name="faculty"]', 'Science')
    await page.selectOption('select[name="department"]', 'Computer Science')

    // Upload file
    await page.setInputFiles('input[type="file"]', 'e2e/fixtures/sample-note.pdf')

    // Submit form
    await page.click('button[type="submit"]')

    // Should show success message
    await expect(page.locator('.success-message')).toContainText('Note uploaded successfully')

    // Should redirect to notes page or show in list
    await expect(page).toHaveURL(/\/(notes|dashboard)/)
  })

  test('should browse and view notes', async ({ page }) => {
    // Navigate to notes page
    await page.goto('/notes')

    // Should show notes list
    await expect(page.locator('.notes-list')).toBeVisible()

    // Click on a note
    await page.click('.note-item:first-child')

    // Should show note details
    await expect(page.locator('.note-detail')).toBeVisible()
    await expect(page.locator('.note-title')).toContainText('Test Note Title')
  })

  test('should download a note', async ({ page }) => {
    // Navigate to a specific note
    await page.goto('/notes/note-id')

    // Click download button
    const downloadPromise = page.waitForEvent('download')
    await page.click('button[aria-label="Download"]')
    const download = await downloadPromise

    // Should download file
    expect(download.suggestedFilename()).toBe('sample-note.pdf')
  })

  test('should search notes by course code', async ({ page }) => {
    // Navigate to notes page
    await page.goto('/notes')

    // Search for notes
    await page.fill('input[placeholder*="search"]', 'CS101')
    await page.click('button[type="submit"]')

    // Should show filtered results
    await expect(page.locator('.note-item')).toHaveCount(1)
    await expect(page.locator('.note-item')).toContainText('CS101')
  })

  test('should filter notes by department', async ({ page }) => {
    // Navigate to notes page
    await page.goto('/notes')

    // Filter by department
    await page.selectOption('select[name="department"]', 'Computer Science')

    // Should show filtered results
    await expect(page.locator('.note-item')).toHaveCount(1)
  })

  test('should show upload progress', async ({ page }) => {
    // Navigate to upload page
    await page.goto('/upload')

    // Select large file for upload
    await page.setInputFiles('input[type="file"]', 'e2e/fixtures/large-note.pdf')

    // Submit form
    await page.click('button[type="submit"]')

    // Should show progress bar
    await expect(page.locator('.upload-progress')).toBeVisible()

    // Progress should complete
    await expect(page.locator('.upload-progress')).toHaveAttribute('aria-valuenow', '100')
  })

  test('should handle upload errors gracefully', async ({ page }) => {
    // Navigate to upload page
    await page.goto('/upload')

    // Try to upload invalid file type
    await page.setInputFiles('input[type="file"]', 'e2e/fixtures/invalid-file.exe')

    // Submit form
    await page.click('button[type="submit"]')

    // Should show error message
    await expect(page.locator('.error-message')).toContainText('File type not allowed')
  })

  test('should show storage quota information', async ({ page }) => {
    // Navigate to profile or dashboard
    await page.goto('/dashboard')

    // Should show storage usage
    await expect(page.locator('.storage-quota')).toBeVisible()
    await expect(page.locator('.storage-used')).toBeVisible()
    await expect(page.locator('.storage-remaining')).toBeVisible()
  })
})