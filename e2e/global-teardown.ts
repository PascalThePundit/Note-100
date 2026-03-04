// Global teardown for E2E tests
import { test as teardown } from '@playwright/test'

teardown('global teardown', async ({}) => {
  // Clean up test database, etc.
  console.log('Tearing down E2E test environment...')
})