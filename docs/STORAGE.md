# File Storage System Documentation

## Overview

Note100 implements a comprehensive file storage system for handling notes, past questions, and user-generated content. The system supports multiple cloud storage providers and includes features for file validation, compression, access control, and GDPR compliance.

## Architecture

### Storage Providers

The system supports multiple cloud storage providers:

1. **Vercel Blob** (Primary) - Recommended for Vercel deployments
2. **Cloudinary** (Fallback) - Good for image-heavy applications

### Core Components

- **StorageService** (`/src/lib/storage.ts`) - Main storage abstraction layer
- **FileProcessor** (`/src/lib/fileProcessor.ts`) - File optimization and validation
- **QuotaManager** (`/src/lib/quotaManager.ts`) - User storage limits and tracking
- **FileAccessControl** (`/src/lib/fileAccessControl.ts`) - Access permissions and security
- **GDPRManager** (`/src/lib/gdprManager.ts`) - Data privacy and retention compliance

## Configuration

### Environment Variables

```env
# Cloudinary (if using Cloudinary)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Vercel Blob (automatically configured in Vercel deployments)
# No additional config needed for Vercel Blob
```

### Storage Limits

| User Role | Base Quota | Prime Multiplier |
|-----------|------------|------------------|
| STUDENT | 50MB | 2x (100MB) |
| COURSEREP | 100MB | 2x (200MB) |
| FACULTYHEAD | 200MB | 2x (400MB) |
| DEVELOPER | 500MB | 2x (1GB) |

## File Processing

### Supported File Types

- **Documents**: PDF, DOC, DOCX, TXT
- **Images**: JPEG, PNG, GIF, WebP
- **Maximum Size**: 50MB per file (configurable)

### Automatic Processing

1. **Validation**: File type and size checking
2. **Optimization**:
   - Images: Resize to max 1920px width, compress
   - PDFs: Remove unused objects
3. **Metadata Storage**: Size, type, upload date, original filename

## API Endpoints

### Upload Endpoints

#### POST `/api/upload/note`
Upload a note file with metadata.

**Request**: `multipart/form-data`
- `title`: string
- `courseCode`: string
- `faculty`: string
- `department`: string
- `uploaderId`: string
- `uploaderRole`: string
- `file`: File

**Response**:
```json
{
  "success": true,
  "note": {...},
  "fileUrl": "https://..."
}
```

#### POST `/api/upload/past-question`
Upload a past question file.

**Request**: Similar to note upload with additional fields:
- `courseTitle`: string
- `semester`: string
- `session`: string

### Access Control Endpoints

#### GET `/api/files/:type/:id`
Download/access a file (with permission checks).

**Query Parameters**:
- `userId`: string

#### DELETE `/api/files/:type/:id`
Delete a file (owner or admin only).

### Admin Endpoints

#### GET `/api/admin/files`
List files for moderation.

**Query Parameters**:
- `userId`: string (admin only)
- `type`: 'all' | 'note' | 'past-question'
- `status`: 'all' | 'pending' | 'approved'
- `page`: number
- `limit`: number

#### POST `/api/admin/files`
Approve/reject files.

**Request**:
```json
{
  "userId": "admin-id",
  "fileId": "file-id",
  "fileType": "note",
  "action": "approve" | "reject"
}
```

### GDPR Endpoints

#### GET `/api/gdpr`
Export user data or get retention stats.

**Query Parameters**:
- `userId`: string
- `action`: 'export' | 'stats'

#### DELETE `/api/gdpr`
Delete or anonymize user data.

**Query Parameters**:
- `userId`: string
- `action`: 'delete' | 'anonymize' | 'cleanup'

## Access Control

### Permission Matrix

| Action | Student (Free) | Student (Prime) | Course Rep | Faculty Head | Developer |
|--------|----------------|-----------------|------------|--------------|-----------|
| Upload | ✓ | ✓ | ✓ | ✓ | ✓ |
| Download Own | ✓ | ✓ | ✓ | ✓ | ✓ |
| Download Approved | Dept/Faculty | All | All | All | All |
| Moderate | ✗ | ✗ | ✗ | ✓ | ✓ |
| Delete Own | ✓ | ✓ | ✓ | ✓ | ✓ |
| Delete Any | ✗ | ✗ | ✗ | ✓ | ✓ |

### File Approval Workflow

1. **Upload**: Files are uploaded but marked as `approved: false`
2. **Moderation**: Faculty heads and developers can approve/reject
3. **Access**: Only approved files are visible to non-owners
4. **Auto-cleanup**: Unapproved files older than 1 year are deleted

## Database Schema

### Updated Models

```prisma
model Note {
  // ... existing fields
  fileSize     Int?     // File size in bytes
  fileType     String?  // MIME type
  originalName String?  // Original filename
  approved     Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model PastQuestion {
  // ... existing fields
  fileSize     Int?     // File size in bytes
  fileType     String?  // MIME type
  originalName String?  // Original filename
  approved     Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

## GDPR Compliance

### Data Retention

- **User Data**: Retained until account deletion
- **Files**: 1 year for unapproved files, indefinite for approved
- **Analytics**: Anonymized after 2 years

### User Rights

- **Right to Access**: Export all personal data
- **Right to Erasure**: Complete account and data deletion
- **Right to Portability**: Data export in machine-readable format
- **Right to Rectification**: Update personal information

### Implementation

- Automatic cleanup of old unapproved files
- Data anonymization for analytics
- Secure deletion from both database and storage
- Audit logging of data operations

## Monitoring and Maintenance

### Usage Tracking

- Storage usage per user
- File upload/download statistics
- Quota utilization alerts

### Maintenance Tasks

```bash
# Run cleanup of old files
npm run cleanup-files

# Generate storage usage report
npm run storage-report

# Check for orphaned files
npm run check-orphaned
```

### Cost Monitoring

- Track storage provider costs
- Monitor bandwidth usage
- Alert on quota exceedances

## Security Considerations

### File Security

- Server-side file type validation
- Size limits and quota enforcement
- Secure file URLs with access controls
- Virus scanning (recommended to add)

### Access Security

- JWT-based authentication
- Role-based access control
- File ownership verification
- Audit logging

### Data Privacy

- Encryption at rest and in transit
- Secure deletion procedures
- GDPR compliance features
- Data minimization principles

## Troubleshooting

### Common Issues

1. **Upload Fails**: Check file size, type, and user quota
2. **Access Denied**: Verify user permissions and file approval status
3. **Storage Full**: Check quota usage and clean up old files
4. **File Not Found**: May have been deleted or moved

### Debug Commands

```bash
# Check storage service status
npm run storage:status

# Validate file permissions
npm run check-permissions --userId=xxx --fileId=yyy

# Test file upload
npm run test-upload
```

## Future Enhancements

- [ ] Virus scanning integration
- [ ] CDN integration for faster downloads
- [ ] File versioning
- [ ] Bulk operations
- [ ] Advanced search and filtering
- [ ] File sharing features
- [ ] Backup and disaster recovery