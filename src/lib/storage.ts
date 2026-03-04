import { put, del, list } from '@vercel/blob';
import { v2 as cloudinary } from 'cloudinary';
import { FileProcessor } from './fileProcessor';

// Configure Cloudinary (fallback option)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface FileMetadata {
  originalName: string;
  mimeType: string;
  size: number;
  uploadedAt: Date;
  uploadedBy: string;
}

export interface UploadResult {
  url: string;
  publicId?: string;
  metadata: FileMetadata;
}

export interface StorageConfig {
  provider: 'vercel-blob' | 'cloudinary';
  maxFileSize: number; // in bytes
  allowedTypes: string[];
}

const defaultConfig: StorageConfig = {
  provider: 'vercel-blob', // Default to Vercel Blob
  maxFileSize: 50 * 1024 * 1024, // 50MB
  allowedTypes: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
};

export class StorageService {
  private config: StorageConfig;

  constructor(config: Partial<StorageConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
  }

  /**
   * Upload a file to cloud storage
   */
  async uploadFile(
    file: Buffer | File,
    filename: string,
    userId: string,
    options: {
      folder?: string;
      public?: boolean;
      skipProcessing?: boolean;
    } = {}
  ): Promise<UploadResult> {
    try {
      // Convert File to Buffer if needed
      const buffer = file instanceof Buffer ? file : Buffer.from(await file.arrayBuffer());

      // Validate file
      const validation = FileProcessor.validateFile(buffer, filename, this.config.maxFileSize);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Process and optimize file
      const processedFile = options.skipProcessing
        ? { buffer, originalSize: buffer.length, processedSize: buffer.length, mimeType: validation.mimeType }
        : await FileProcessor.processFile(buffer, validation.mimeType);

      const metadata: FileMetadata = {
        originalName: filename,
        mimeType: processedFile.mimeType,
        size: processedFile.processedSize,
        uploadedAt: new Date(),
        uploadedBy: userId,
      };

      let result: UploadResult;

      if (this.config.provider === 'vercel-blob') {
        result = await this.uploadToVercelBlob(processedFile.buffer, filename, metadata, options);
      } else {
        result = await this.uploadToCloudinary(processedFile.buffer, filename, metadata, options);
      }

      return result;
    } catch (error) {
      console.error('File upload failed:', error);
      throw new Error(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a file from storage
   */
  async deleteFile(urlOrPublicId: string): Promise<void> {
    try {
      if (this.config.provider === 'vercel-blob') {
        await del(urlOrPublicId);
      } else {
        // Extract public_id from Cloudinary URL
        const publicId = this.extractCloudinaryPublicId(urlOrPublicId);
        if (publicId) {
          await cloudinary.uploader.destroy(publicId);
        }
      }
    } catch (error) {
      console.error('File deletion failed:', error);
      throw new Error(`Deletion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(url: string): Promise<FileMetadata | null> {
    // This would require storing metadata separately or parsing from storage
    // For now, return null - metadata should be stored in database
    return null;
  }



  /**
   * Upload to Vercel Blob
   */
  private async uploadToVercelBlob(
    file: Buffer | File,
    filename: string,
    metadata: FileMetadata,
    options: { folder?: string; public?: boolean }
  ): Promise<UploadResult> {
    const blob = await put(filename, file, {
      access: options.public === false ? 'private' : 'public',
      addRandomSuffix: true,
    });

    return {
      url: blob.url,
      metadata,
    };
  }

  /**
   * Upload to Cloudinary
   */
  private async uploadToCloudinary(
    file: Buffer | File,
    filename: string,
    metadata: FileMetadata,
    options: { folder?: string; public?: boolean }
  ): Promise<UploadResult> {
    const uploadOptions: any = {
      folder: options.folder || 'note100',
      resource_type: 'auto',
      public_id: `${Date.now()}-${filename.replace(/[^a-zA-Z0-9]/g, '_')}`,
    };

    const result = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      if (file instanceof Buffer) {
        stream.end(file);
      } else {
        // Handle File object
        file.arrayBuffer().then(buffer => stream.end(Buffer.from(buffer)));
      }
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      metadata,
    };
  }

  /**
   * Extract public ID from Cloudinary URL
   */
  private extractCloudinaryPublicId(url: string): string | null {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z]+$/);
    return match ? match[1] : null;
  }

  /**
   * Get MIME type from filename
   */
  private getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain',
    };
    return mimeTypes[ext || ''] || 'application/octet-stream';
  }

  /**
   * Get file size
   */
  private getFileSize(file: Buffer | File): number {
    return file instanceof Buffer ? file.length : file.size;
  }
}

// Export singleton instance
export const storageService = new StorageService();

// Utility functions for backward compatibility
export async function uploadFileToCloud(
  file: Buffer | File,
  filename: string,
  userId: string
): Promise<string> {
  const result = await storageService.uploadFile(file, filename, userId);
  return result.url;
}

export async function deleteFileFromCloud(url: string): Promise<void> {
  await storageService.deleteFile(url);
}