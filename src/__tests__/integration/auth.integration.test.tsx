import { render, screen } from '@testing-library/react'
import LoginForm from '@/app/onboarding/login/login-form'

describe('LoginForm', () => {
  it('should render the login form', () => {
    render(<LoginForm />)
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
  })
})
