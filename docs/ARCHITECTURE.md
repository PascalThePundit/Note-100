# Note100 v3 Architecture

## Overview

Note100 is structured as a modern Next.js application using the App Router, with a built-in API layer and server-side components. The architecture follows a modular monorepo approach, keeping frontend, backend, and shared utilities organized yet interconnected.

## Directory Structure

### `/src`

The main source directory containing all application code.

#### `/app`

Next.js 13+ App Router directory structure:

- `(auth)`: Authentication-related pages and components
- `(dashboard)`: Main dashboard and learning interface
- `(social)`: Social features and student interaction

#### `/components`

Reusable React components:

- `ui/`: Basic UI components (buttons, inputs, etc.)
- `layout/`: Layout-specific components
- `shared/`: Shared components used across features

#### `/lib`

Shared utilities and service integrations:

- `prisma.ts`: Database client configuration
- `auth.ts`: Authentication utilities
- `paystack.ts`: Payment integration
- `voho.ts`: AI integration
- `utils/`: General utility functions

#### `/server`

Server-side logic:

- `controllers/`: API endpoint logic
- `routes/`: API route definitions
- `middlewares/`: Request middleware
- `socket/`: WebSocket handling

#### `/types`

TypeScript type definitions:

- `index.d.ts`: Global type declarations
- `models.d.ts`: Data model types

#### `/hooks`

Custom React hooks:

- `useAuth.ts`: Authentication state management
- `useSubscription.ts`: Subscription handling
- `useSocket.ts`: WebSocket connections

### `/public`

Static assets:

- `icons/`: UI icons
- `images/`: Image assets
- `manifest.json`: PWA manifest

### `/docs`

Project documentation:

- `AUDIT.md`: Project audit results
- `ARCHITECTURE.md`: This file
- `CHANGELOG.md`: Version history

## Why This Structure?

1. **Separation of Concerns**: Clear separation between frontend, backend, and shared code while maintaining easy imports through path aliases.

2. **Scalability**: Each feature area has its dedicated space to grow without interfering with others.

3. **Maintainability**: Consistent patterns and organization make it easier for developers to locate and modify code.

4. **Performance**: App Router's server components and route groups optimize for performance by default.

## Next Steps

Section 3 will focus on Environment Configuration, including:

- Setting up environment variables
- Configuring development tools
- Establishing CI/CD pipelines
