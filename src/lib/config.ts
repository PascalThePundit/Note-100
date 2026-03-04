// Environment variable configuration with validation
// This file centralizes environment variable access and ensures required variables are present

function getRequiredEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Required environment variable ${name} is not set`);
  }
  return value;
}

function getOptionalEnvVar(name: string, defaultValue: string): string {
  return process.env[name] || defaultValue;
}

// Database
export const DATABASE_URL = getRequiredEnvVar('DATABASE_URL');

// Authentication
export const NEXTAUTH_SECRET = getRequiredEnvVar('NEXTAUTH_SECRET');
export const NEXTAUTH_URL = getRequiredEnvVar('NEXTAUTH_URL');
export const JWT_SECRET = getRequiredEnvVar('JWT_SECRET');
export const TOKEN_EXPIRY = getOptionalEnvVar('TOKEN_EXPIRY', '7d');

// External Services
export const OPENAI_API_KEY = getRequiredEnvVar('OPENAI_API_KEY');
export const PAYSTACK_SECRET_KEY = getRequiredEnvVar('PAYSTACK_SECRET_KEY');
export const PAYSTACK_PUBLIC_KEY = getRequiredEnvVar('PAYSTACK_PUBLIC_KEY');

// Application
export const NODE_ENV = getOptionalEnvVar('NODE_ENV', 'development');
export const FRONTEND_URL = getRequiredEnvVar('FRONTEND_URL');
export const NEXT_PUBLIC_SOCKET_URL = getOptionalEnvVar('NEXT_PUBLIC_SOCKET_URL', 'http://localhost:3001');
export const VOHO_MODEL = getOptionalEnvVar('VOHO_MODEL', 'gpt-4o-mini');