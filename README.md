# Note100

A modern, AI-powered learning platform for students to share notes, collaborate, and enhance their academic experience.

## Features

- **Note Sharing**: Upload and share study materials with peers
- **AI-Powered Learning**: Voho AI assistant for question analysis and predictions
- **Social Collaboration**: Connect with classmates, join discussions, and form study groups
- **Anonymous Mode**: Safe space for peer discussions without judgment
- **Payment Integration**: Subscription-based premium features
- **Admin Dashboard**: Comprehensive user and content management
- **Real-time Notifications**: Stay updated with Socket.io integration
- **GDPR Compliant**: Privacy-focused with data protection features

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **AI**: OpenAI API
- **Payments**: Paystack
- **Storage**: Vercel Blob / Cloudinary
- **Real-time**: Socket.io
- **Testing**: Jest, Playwright, MSW

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Git

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd note100
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   # Fill in your environment variables
   ```

4. Set up the database:
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run test:coverage` - Run tests with coverage
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
├── components/          # Reusable React components
├── lib/                 # Utility functions and services
├── server/              # Server-side logic
├── types/               # TypeScript type definitions
├── hooks/               # Custom React hooks
└── __tests__/           # Test files

docs/                    # Documentation
prisma/                  # Database schema and migrations
e2e/                     # End-to-end tests
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and proprietary.

## Support

For support, please contact the development team or create an issue in the repository.
