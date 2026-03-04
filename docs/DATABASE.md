# Note100 Database Setup and Architecture

## Database Setup

### Prerequisites

- PostgreSQL database (local or cloud)
- Node.js and npm installed

### Environment Variables

Create a `.env` file in the project root with:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/note100?schema=public"
```

### Local PostgreSQL Setup

#### Option 1: Docker (Recommended)

1. Install Docker Desktop
2. Run PostgreSQL container:
   ```bash
   docker run --name note100-postgres -e POSTGRES_DB=note100 -e POSTGRES_USER=note100 -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
   ```
3. Update `DATABASE_URL` in `.env`:
   ```
   DATABASE_URL="postgresql://note100:password@localhost:5432/note100?schema=public"
   ```

#### Option 2: Native PostgreSQL Installation

1. Download and install PostgreSQL from https://www.postgresql.org/
2. Create a database named `note100`
3. Create a user with appropriate permissions
4. Update `DATABASE_URL` accordingly

### Database Initialization

Run the automated setup script:

```bash
npm run setup:db
```

This will:
- Generate the Prisma client
- Create and run the initial migration
- Seed the database with sample data

### Manual Setup (Alternative)

If you prefer manual control:

```bash
# Generate Prisma client
npm run db:generate

# Create initial migration
npm run db:migrate -- --name init

# Seed database
npm run db:seed
```

### Database Management Scripts

- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run migrations
- `npm run db:seed` - Seed database
- `npm run db:reset` - Reset database (development only)
- `npm run db:studio` - Open Prisma Studio

### Health Checks

The application includes database health checks:

- API endpoint: `GET /api/health`
- Returns database connection status

## Database Schema

### Core Models

#### User

The central model representing all users in the system.

**Fields:**
- `id`: Unique identifier (CUID)
- `email`: Unique email address
- `name`: User's full name (optional)
- `password`: Hashed password
- `role`: User role (enum: STUDENT, COURSEREP, FACULTYHEAD, DEVELOPER)
- `department`: Academic department (optional)
- `faculty`: Academic faculty (optional)
- `repCode`: Representative code (optional)
- `facultyCode`: Faculty code (optional)
- `isVerified`: Email verification status
- `deviceId`: Device identifier (optional)
- `deviceLocked`: Device lock status
- `subscriptionType`: Subscription level (STANDARD, PRIME)
- `subscriptionEnd`: Subscription end date (optional)
- `aiCredits`: Available AI credits
- `createdAt`: Account creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- Notes, Posts, Comments, Reactions, AIUsage, Payments, Events, Messages, AnonymousNight

#### Note

Represents educational materials uploaded by users.

**Fields:**
- `id`: Unique identifier (CUID)
- `title`: Note title
- `courseCode`: Associated course code
- `faculty`: Academic faculty
- `department`: Academic department
- `uploaderId`: ID of the uploading user
- `uploaderRole`: Role of uploader
- `fileUrl`: URL to the stored file
- `approved`: Moderation status
- `createdAt`: Upload timestamp

**Relations:**
- Belongs to User

#### Payment

Records of subscription payments.

**Fields:**
- `id`: Unique identifier (CUID)
- `userId`: ID of the paying user
- `amount`: Payment amount (float)
- `type`: Subscription type (STANDARD, PRIME)
- `reference`: Unique payment reference
- `status`: Payment status (PENDING, SUCCESS, FAILED)
- `createdAt`: Payment timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- Belongs to User

#### Post

Social interactions and announcements.

**Fields:**
- `id`: Unique identifier (CUID)
- `userId`: ID of the posting user
- `department`: Department context
- `faculty`: Faculty context
- `content`: Post content
- `imageUrl`: Optional image URL
- `pinned`: Pinned status
- `createdAt`: Post timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- Comments, Reactions, User

#### AIUsage

Tracks AI interactions.

**Fields:**
- `id`: Unique identifier (CUID)
- `userId`: ID of the user
- `taskType`: Type of AI task
- `creditsUsed`: Credits consumed
- `prompt`: User prompt
- `response`: AI response (optional)
- `model`: AI model used
- `createdAt`: Interaction timestamp

**Relations:**
- Belongs to User

### Enums

#### Role
- `STUDENT`: Regular student user
- `COURSEREP`: Course representative
- `FACULTYHEAD`: Faculty administrator
- `DEVELOPER`: System administrator

#### SubscriptionType
- `STANDARD`: Basic access
- `PRIME`: Premium features

#### PaymentStatus
- `PENDING`: Payment initiated
- `SUCCESS`: Payment completed
- `FAILED`: Payment failed

### Additional Models

- `VerificationCode`: Email verification codes
- `RoleAudit`: Role change history
- `PastQuestion`: Past exam questions
- `Subscription`: Subscription records
- `Event`: Academic events
- `Message`: Chat messages
- `AnonymousNight`: Anonymous discussion events
- `Comment`: Post comments
- `Reaction`: Post reactions
- `ModerationLog`: Admin actions
- `AnonymousMessage`: Anonymous messages
- `VerificationImage`: User verification images
- `AdminAction`: Admin action logs
- `AIConfig`: AI model configurations
- `LearningProfile`: User learning data
- `Summary`: Note summaries
- `ReadingProgress`: Reading progress tracking

## Migration Strategy

- Use Prisma migrations for schema changes
- Test migrations in development before production
- Backup database before major migrations
- Use `prisma migrate dev` for development
- Use `prisma migrate deploy` for production

## Production Considerations

- Use connection pooling (Prisma handles this)
- Set appropriate connection limits
- Monitor database performance
- Regular backups
- Use environment-specific DATABASE_URL
