import { test, expect } from '@playwright/test'

test.describe('User Authentication', () => {
  test('should register a new user successfully', async ({ page }) => {
    // Navigate to registration page
    await page.goto('/register')

    // Fill registration form
    await page.fill('input[name="name"]', 'Test User')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.fill('input[name="confirmPassword"]', 'password123')
    await page.selectOption('select[name="department"]', 'Computer Science')
    await page.selectOption('select[name="faculty"]', 'Science')

    // Submit form
    await page.click('button[type="submit"]')

    // Should redirect to verification or login page
    await expect(page).toHaveURL(/\/(verify|login)/)
  })

  test('should login existing user successfully', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login')

    // Fill login form
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')

    // Submit form
    await page.click('button[type="submit"]')

    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')

    // Should see user name in navigation
    await expect(page.locator('nav')).toContainText('Test User')
  })

  test('should show error for invalid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login')

    // Fill login form with wrong credentials
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'wrongpassword')

    // Submit form
    await page.click('button[type="submit"]')

    // Should show error message
    await expect(page.locator('.error-message')).toContainText('Invalid credentials')
  })

  test('should logout user successfully', async ({ page }) => {
    // First login
    await page.goto('/login')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/dashboard')

    // Click logout
    await page.click('button[aria-label="Logout"]')

    // Should redirect to login page
    await expect(page).toHaveURL('/login')
  })

  test('should redirect unauthenticated users to login', async ({ page }) => {
    // Try to access protected page
    await page.goto('/dashboard')

    // Should redirect to login
    await expect(page).toHaveURL('/login')
  })

  test('should handle password reset flow', async ({ page }) => {
    // Navigate to forgot password page
    await page.goto('/forgot-password')

    // Fill email
    await page.fill('input[name="email"]', 'test@example.com')

    // Submit form
    await page.click('button[type="submit"]')

    // Should show success message
    await expect(page.locator('.success-message')).toContainText('Password reset email sent')
  })
})