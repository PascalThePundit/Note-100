# Note100 Role-Based Access Control

## Role Hierarchy

### 1. Student (Base Role)

- Default role for all new users
- Can:
  - View approved notes
  - Create posts
  - Join study groups
  - Use Voho AI assistant
  - Subscribe to premium features

### 2. Course Representative

- Requires verification code
- Inherits Student permissions
- Additional capabilities:
  - Upload course materials
  - Moderate student posts
  - Create study groups
  - Pin important announcements
  - Access course analytics

### 3. Faculty Head

- Highest academic role
- Inherits Course Rep permissions
- Additional capabilities:
  - Generate course rep codes
  - Approve/reject uploaded materials
  - Manage department settings
  - Access faculty-wide analytics
  - Create official announcements

### 4. Developer

- System administration role
- Full platform access
- Reserved for technical team

## Course Rep Code System

### Overview

The Course Rep Code system is a secure way to verify and assign course representative privileges to users.

### How It Works

1. Faculty Head or Developer generates a unique code for a specific department
2. Code is shared with the designated course representative
3. Course rep enters code during account upgrade
4. System verifies code and upgrades user role
5. Code is marked as used but maintains the relationship

### Code Structure

- 8-character unique identifier
- Linked to specific faculty and department
- One-time use
- Trackable through CourseRepCode model

### Security Features

- Codes are single-use only
- Department/Faculty specific
- Tracked assignment history
- Automatic expiration (planned feature)

## Future Enhancements

### Role Extensions

1. Department Coordinator

   - Between Course Rep and Faculty Head
   - Manages multiple course reps
   - Department-wide announcements

2. Academic Advisor
   - Student guidance role
   - Access to advisee records
   - Direct communication channel

### Permission System Updates

1. Granular Permissions

   - Custom permission sets
   - Time-based access
   - Resource-specific privileges

2. Role Templates
   - Custom role creation
   - Permission inheritance
   - Department-specific roles

## Technical Implementation

### Models

1. User

   - Basic profile
   - Role assignment
   - Department/Faculty association

2. CourseRepCode
   - Verification codes
   - Department mapping
   - Usage tracking

### Utilities

Located in `/src/lib/roleUtils.ts`:

- `isAdmin()`: Check administrative access
- `canUploadNotes()`: Check upload permissions
- `canManageRepCodes()`: Check code management access
- `canApproveNotes()`: Check approval permissions
