// Global setup for E2E tests
import { test as setup } from '@playwright/test'

setup('global setup', async ({}) => {
  // Setup test database, seed data, etc.
  console.log('Setting up E2E test environment...')
})