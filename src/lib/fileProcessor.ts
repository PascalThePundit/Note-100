import sharp from 'sharp';
import { PDFDocument } from 'pdf-lib';

export interface ProcessedFile {
  buffer: Buffer;
  originalSize: number;
  processedSize: number;
  mimeType: string;
}

export class FileProcessor {
  /**
   * Process and optimize file based on type
   */
  static async processFile(file: Buffer, mimeType: string): Promise<ProcessedFile> {
    const originalSize = file.length;

    switch (mimeType) {
      case 'image/jpeg':
      case 'image/png':
      case 'image/gif':
      case 'image/webp':
        return await this.optimizeImage(file, mimeType);

      case 'application/pdf':
        return await this.optimizePDF(file);

      default:
        // Return original file for other types
        return {
          buffer: file,
          originalSize,
          processedSize: originalSize,
          mimeType,
        };
    }
  }

  /**
   * Optimize image files
   */
  private static async optimizeImage(buffer: Buffer, mimeType: string): Promise<ProcessedFile> {
    try {
      let sharpInstance = sharp(buffer);

      // Resize if too large (max 1920px width, maintain aspect ratio)
      const metadata = await sharpInstance.metadata();
      if (metadata.width && metadata.width > 1920) {
        sharpInstance = sharpInstance.resize(1920, null, {
          withoutEnlargement: true,
          fit: 'inside'
        });
      }

      // Compress based on format
      switch (mimeType) {
        case 'image/jpeg':
          sharpInstance = sharpInstance.jpeg({ quality: 85 });
          break;
        case 'image/png':
          sharpInstance = sharpInstance.png({ compressionLevel: 6 });
          break;
        case 'image/webp':
          sharpInstance = sharpInstance.webp({ quality: 85 });
          break;
      }

      const processedBuffer = await sharpInstance.toBuffer();
      const processedSize = processedBuffer.length;

      return {
        buffer: processedBuffer,
        originalSize: buffer.length,
        processedSize,
        mimeType,
      };
    } catch (error) {
      console.warn('Image optimization failed, using original:', error);
      return {
        buffer,
        originalSize: buffer.length,
        processedSize: buffer.length,
        mimeType,
      };
    }
  }

  /**
   * Optimize PDF files
   */
  private static async optimizePDF(buffer: Buffer): Promise<ProcessedFile> {
    try {
      const pdfDoc = await PDFDocument.load(buffer);

      // Basic PDF optimization - remove unused objects
      const optimizedPdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });

      const processedSize = optimizedPdfBytes.length;

      return {
        buffer: Buffer.from(optimizedPdfBytes),
        originalSize: buffer.length,
        processedSize,
        mimeType: 'application/pdf',
      };
    } catch (error) {
      console.warn('PDF optimization failed, using original:', error);
      return {
        buffer,
        originalSize: buffer.length,
        processedSize: buffer.length,
        mimeType: 'application/pdf',
      };
    }
  }

  /**
   * Validate file type and size
   */
  static validateFile(file: Buffer, filename: string, maxSize: number = 50 * 1024 * 1024): {
    isValid: boolean;
    error?: string;
    mimeType: string;
  } {
    const mimeType = this.getMimeType(filename);
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];

    if (!allowedTypes.includes(mimeType)) {
      return {
        isValid: false,
        error: `File type ${mimeType} is not allowed`,
        mimeType,
      };
    }

    if (file.length > maxSize) {
      return {
        isValid: false,
        error: `File size ${file.length} exceeds maximum allowed size ${maxSize}`,
        mimeType,
      };
    }

    return {
      isValid: true,
      mimeType,
    };
  }

  /**
   * Get MIME type from filename
   */
  private static getMimeType(filename: string): string {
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
}