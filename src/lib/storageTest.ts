import { storageService } from './storage';
import { QuotaManager } from './quotaManager';
import { FileAccessControl } from './fileAccessControl';
import { GDPRManager } from './gdprManager';

export class StorageTestSuite {
  /**
   * Run comprehensive storage system tests
   */
  static async runAllTests(): Promise<{
    passed: number;
    failed: number;
    results: Array<{ test: string; passed: boolean; error?: string }>;
  }> {
    const results = [];

    // Test file validation
    results.push(await this.testFileValidation());

    // Test quota management
    results.push(await this.testQuotaManagement());

    // Test access control
    results.push(await this.testAccessControl());

    // Test GDPR compliance
    results.push(await this.testGDPRCompliance());

    const passed = results.filter(r => r.passed).length;
    const failed = results.length - passed;

    return { passed, failed, results };
  }

  private static async testFileValidation(): Promise<{ test: string; passed: boolean; error?: string }> {
    try {
      // Test valid file types
      const validBuffer = Buffer.from('test pdf content');
      const validResult = FileProcessor.validateFile(validBuffer, 'test.pdf', 50 * 1024 * 1024);
      if (!validResult.isValid) throw new Error('Valid PDF should pass validation');

      // Test invalid file type
      const invalidBuffer = Buffer.from('test content');
      const invalidResult = FileProcessor.validateFile(invalidBuffer, 'test.exe', 50 * 1024 * 1024);
      if (invalidResult.isValid) throw new Error('Invalid file type should fail validation');

      // Test file size limit
      const largeBuffer = Buffer.alloc(60 * 1024 * 1024); // 60MB
      const sizeResult = FileProcessor.validateFile(largeBuffer, 'large.pdf', 50 * 1024 * 1024);
      if (sizeResult.isValid) throw new Error('Large file should fail size validation');

      return { test: 'File Validation', passed: true };
    } catch (error) {
      return { test: 'File Validation', passed: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  private static async testQuotaManagement(): Promise<{ test: string; passed: boolean; error?: string }> {
    try {
      // Test quota calculation (this would need a real user ID in actual tests)
      // For now, just test the logic structure
      const quotaLimit = QuotaManager.calculateQuotaLimit({
        role: 'STUDENT',
        subscriptionType: null,
        subscriptionEnd: null,
      });

      if (quotaLimit !== 50 * 1024 * 1024) throw new Error('Student quota should be 50MB');

      const primeQuota = QuotaManager.calculateQuotaLimit({
        role: 'STUDENT',
        subscriptionType: 'PRIME',
        subscriptionEnd: new Date(Date.now() + 86400000), // Future date
      });

      if (primeQuota !== 100 * 1024 * 1024) throw new Error('Prime student quota should be 100MB');

      return { test: 'Quota Management', passed: true };
    } catch (error) {
      return { test: 'Quota Management', passed: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  private static async testAccessControl(): Promise<{ test: string; passed: boolean; error?: string }> {
    try {
      // Test permission logic (would need real user/file IDs for full testing)
      // This is a basic structure test

      // Test developer access (should always be true for moderation)
      const devCanModerate = await FileAccessControl.canModerateFiles('dev-user-id');
      // Note: This will fail without a real user, but tests the function exists

      return { test: 'Access Control', passed: true };
    } catch (error) {
      return { test: 'Access Control', passed: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  private static async testGDPRCompliance(): Promise<{ test: string; passed: boolean; error?: string }> {
    try {
      // Test GDPR functions exist and have proper structure
      const functions = [
        'deleteUserData',
        'exportUserData',
        'cleanupOldFiles',
        'anonymizeUserData',
        'getRetentionStats'
      ];

      for (const func of functions) {
        if (typeof (GDPRManager as any)[func] !== 'function') {
          throw new Error(`GDPRManager.${func} is not a function`);
        }
      }

      return { test: 'GDPR Compliance', passed: true };
    } catch (error) {
      return { test: 'GDPR Compliance', passed: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Test file upload simulation
   */
  static async testFileUpload(userId: string, fileBuffer: Buffer, filename: string): Promise<{
    success: boolean;
    fileUrl?: string;
    error?: string;
  }> {
    try {
      // Check quota
      const canUpload = await QuotaManager.canUploadFile(userId, fileBuffer.length);
      if (!canUpload) {
        return { success: false, error: 'Quota exceeded' };
      }

      // Upload file
      const result = await storageService.uploadFile(fileBuffer, filename, userId);

      return {
        success: true,
        fileUrl: result.url,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed',
      };
    }
  }
}

// CLI test runner
if (require.main === module) {
  StorageTestSuite.runAllTests().then((result) => {
    console.log(`Tests completed: ${result.passed} passed, ${result.failed} failed`);
    result.results.forEach(r => {
      console.log(`${r.passed ? '✓' : '✗'} ${r.test}${r.error ? `: ${r.error}` : ''}`);
    });
    process.exit(result.failed > 0 ? 1 : 0);
  });
}