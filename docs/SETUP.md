# Setup Guide

This guide will help you set up the Note100 project for development and production.

## Prerequisites

- Node.js 18+
- PostgreSQL database
- Git

## Environment Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in the required environment variables in `.env.local`:

   ### Database
   - `DATABASE_URL`: PostgreSQL connection string (e.g., `postgresql://user:password@localhost:5432/note100?schema=public`)

   ### Authentication
   - `NEXTAUTH_SECRET`: Secret key for NextAuth.js (generate a random string)
   - `NEXTAUTH_URL`: Base URL for NextAuth.js (http://localhost:3000 for development, https://yourdomain.com for production)
   - `JWT_SECRET`: Secret key for JWT token signing (generate a random string)
   - `TOKEN_EXPIRY`: JWT token expiry time (default: 7d)

   ### External Services
   - `OPENAI_API_KEY`: API key from OpenAI
   - `PAYSTACK_SECRET_KEY`: Secret key from Paystack
   - `PAYSTACK_PUBLIC_KEY`: Public key from Paystack

   ### Application
   - `NODE_ENV`: Environment (development/production)
   - `FRONTEND_URL`: Frontend URL for payment callbacks
   - `NEXT_PUBLIC_SOCKET_URL`: Socket.io server URL (optional, defaults to http://localhost:3001)
   - `VOHO_MODEL`: OpenAI model for Voho AI (optional, defaults to gpt-4o-mini)

3. Ensure all required variables are set. The application will throw descriptive errors if any are missing.

## Database Setup

1. Install Prisma CLI if not already installed:
   ```bash
   npm install -g prisma
   ```

2. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```

3. (Optional) Seed the database:
   ```bash
   npx prisma db seed
   ```

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Deployment

1. Set `NODE_ENV=production`
2. Update `NEXTAUTH_URL` to your production domain
3. Update `FRONTEND_URL` to your production frontend URL
4. Ensure all secrets are properly set in your production environment
5. Build and start the application:
   ```bash
   npm run build
   npm start
   ```

## Troubleshooting

- If you see errors about missing environment variables, check that all required variables are set in `.env.local`
- Ensure your PostgreSQL database is running and accessible
- For payment features, verify your Paystack keys are correct
- For AI features, ensure your OpenAI API key is valid