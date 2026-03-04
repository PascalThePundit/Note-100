# Testing Documentation

## Overview

Note100 implements a comprehensive testing strategy with multiple layers of testing to ensure code quality, reliability, and user experience. The testing framework includes unit tests, integration tests, and end-to-end tests.

## Testing Stack

### Frameworks and Tools

- **Jest**: Primary testing framework for unit and integration tests
- **React Testing Library**: For component testing with user-centric approach
- **Playwright**: For end-to-end testing across multiple browsers
- **MSW (Mock Service Worker)**: For API mocking in integration tests
- **@testing-library/jest-dom**: Additional Jest matchers for DOM testing

## Test Structure

```
├── src/
│   ├── __tests__/                    # Unit and integration tests
│   │   ├── factories.ts             # Test data factories
│   │   ├── integration/             # Integration tests
│   │   └── utils.test.ts            # Utility function tests
│   └── **/__tests__/                # Component and API tests
├── e2e/                             # End-to-end tests
│   ├── auth.spec.ts                 # Authentication tests
│   ├── notes.spec.ts                # Note management tests
│   ├── global-setup.ts              # E2E setup
│   └── global-teardown.ts           # E2E cleanup
├── jest.config.js                   # Jest configuration
├── jest.setup.js                    # Jest global setup
└── playwright.config.ts             # Playwright configuration
```

## Running Tests

### Unit Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### End-to-End Tests

```bash
# Run E2E tests
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui

# Run E2E tests in debug mode
npm run test:e2e:debug
```

### All Tests

```bash
# Run linting, unit tests, and E2E tests
npm run test:all
```

## Test Categories

### 1. Unit Tests

Unit tests focus on individual functions, components, and modules in isolation.

#### What to Test

- **Utility Functions**: Pure functions, data transformations
- **Custom Hooks**: Hook logic, state management
- **Components**: Rendering, user interactions, props handling
- **API Routes**: Request/response handling, validation
- **Business Logic**: Calculations, data processing

#### Examples

```typescript
// Utility function test
describe('cn', () => {
  it('should merge class names correctly', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2')
  })
})

// Component test
describe('Button', () => {
  it('should render with correct text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })
})

// API route test
describe('/api/upload/note', () => {
  it('should upload note successfully', async () => {
    const response = await POST(mockRequest)
    expect(response.status).toBe(200)
  })
})
```

### 2. Integration Tests

Integration tests verify that different parts of the application work together correctly.

#### What to Test

- **API Endpoints**: Full request/response cycles with mocked dependencies
- **Component Integration**: Components working with real contexts/hooks
- **Database Operations**: CRUD operations with test database
- **External Services**: Integration with mocked external APIs

#### Examples

```typescript
// API integration test with MSW
describe('NoteUploadForm Integration', () => {
  it('should upload note successfully', async () => {
    server.use(
      rest.post('/api/upload/note', (req, res, ctx) => {
        return res(ctx.json({ success: true }))
      })
    )

    render(<NoteUploadForm />)
    // ... test interactions
  })
})
```

### 3. End-to-End Tests

E2E tests simulate real user interactions across the entire application.

#### What to Test

- **User Journeys**: Complete user workflows
- **Critical Paths**: Login, upload, browse, purchase flows
- **Cross-browser Compatibility**: Functionality across different browsers
- **Performance**: Page load times, interaction responsiveness

#### Examples

```typescript
// E2E test
test('should upload a note successfully', async ({ page }) => {
  await page.goto('/upload')
  await page.fill('input[name="title"]', 'Test Note')
  await page.setInputFiles('input[type="file"]', 'test.pdf')
  await page.click('button[type="submit"]')

  await expect(page.locator('.success-message')).toBeVisible()
})
```

## Test Data Management

### Test Factories

Use factories to create consistent test data:

```typescript
import { createMockUser, createMockNote } from '@/__tests__/factories'

const user = createMockUser({ role: 'STUDENT' })
const note = createMockNote({ uploaderId: user.id })
```

### Fixtures

Predefined data for specific scenarios:

```typescript
export const testFixtures = {
  adminUser: createMockUser({ role: 'DEVELOPER' }),
  approvedNote: createMockNote({ approved: true }),
}
```

## Mocking Strategy

### API Mocking with MSW

```typescript
import { rest } from 'msw'
import { setupServer } from 'msw/node'

const server = setupServer(
  rest.get('/api/user', (req, res, ctx) => {
    return res(ctx.json({ user: mockUser }))
  })
)
```

### Database Mocking

```typescript
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    }
  }
}))
```

### External Services

Mock external APIs and services to ensure tests are isolated and fast.

## Configuration

### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
  ],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}
```

### Playwright Configuration

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
})
```

## CI/CD Integration

### GitHub Actions Workflow

The CI/CD pipeline includes:

1. **Linting**: Code style and error checking
2. **Unit Tests**: Fast feedback on code changes
3. **Integration Tests**: API and component integration
4. **E2E Tests**: Full user journey validation
5. **Security Checks**: Dependency auditing and CodeQL analysis
6. **Deployment**: Automatic deployment on successful tests

### Test Environments

- **Development**: Local testing during development
- **CI**: Automated testing on every push/PR
- **Staging**: Full E2E testing before production
- **Production**: Smoke tests after deployment

## Best Practices

### Writing Tests

1. **Test Behavior, Not Implementation**: Focus on what the code does, not how
2. **Keep Tests Simple**: One concept per test
3. **Use Descriptive Names**: Tests should read like documentation
4. **Avoid Test Interdependencies**: Each test should be independent
5. **Test Edge Cases**: Don't just test happy paths

### Test Organization

1. **Arrange-Act-Assert**: Structure tests clearly
2. **Use Page Objects**: For complex E2E test pages
3. **Group Related Tests**: Use `describe` blocks effectively
4. **Mock External Dependencies**: Keep tests fast and reliable

### Performance

1. **Parallel Execution**: Run tests in parallel when possible
2. **Selective Testing**: Use `--testPathPattern` for focused testing
3. **Caching**: Leverage Jest's caching for faster reruns
4. **Database Optimization**: Use in-memory databases for tests

## Coverage Goals

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: Key user flows covered
- **E2E Tests**: Critical paths and user journeys

## Debugging Tests

### Common Issues

1. **Async Operations**: Use `await` and `waitFor`
2. **Timing Issues**: Adjust timeouts and use `waitFor`
3. **Mocking Problems**: Ensure mocks are properly reset
4. **Environment Differences**: Account for CI vs local differences

### Debugging Tools

```bash
# Debug specific test
npm test -- --testNamePattern="should upload note"

# Run tests with debugging
npm run test:e2e:debug

# View coverage report
npm run test:coverage && open coverage/lcov-report/index.html
```

## Contributing

### Adding New Tests

1. **Follow Naming Conventions**: `*.test.ts`, `*.spec.ts` for E2E
2. **Add to Appropriate Directory**: Unit tests in `__tests__/`, E2E in `e2e/`
3. **Update Documentation**: Add new test scenarios to this doc
4. **Ensure CI Passes**: All tests must pass before merging

### Test Maintenance

1. **Regular Review**: Update tests when code changes
2. **Remove Flaky Tests**: Fix or remove unreliable tests
3. **Performance Monitoring**: Keep test execution times reasonable
4. **Coverage Monitoring**: Maintain coverage thresholds

## Troubleshooting

### Test Failures

- **Check Dependencies**: Ensure all test dependencies are installed
- **Database State**: Reset database between tests
- **Mock Setup**: Verify mocks are properly configured
- **Timing Issues**: Use appropriate wait strategies

### CI Issues

- **Environment Variables**: Ensure all required env vars are set
- **Database Connection**: Verify test database is accessible
- **Browser Setup**: Ensure Playwright browsers are installed
- **Cache Issues**: Clear caches if tests behave unexpectedly

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [MSW Documentation](https://mswjs.io/docs/)
- [Testing Library](https://testing-library.com/docs/)