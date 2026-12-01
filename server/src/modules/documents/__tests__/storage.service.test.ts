import { describe, it, expect } from 'vitest';
import { StorageServiceFactory } from '../storage.service.js';
import { MockStorageService } from '../services/mock-storage.service.js';
import { S3StorageService } from '../services/s3-storage.service.js';
import { presignUploadSchema, confirmUploadSchema } from '../document.types.js';
import { DocumentCategory } from '@prisma/client';

describe('Storage Service & Factory', () => {
  it('StorageServiceFactory creates MockStorageService when requested', () => {
    const service = StorageServiceFactory.create('mock');
    expect(service).toBeInstanceOf(MockStorageService);
    expect(service.providerName).toBe('mock');
  });

  it('StorageServiceFactory creates S3StorageService when requested', () => {
    const service = StorageServiceFactory.create('s3');
    expect(service).toBeInstanceOf(S3StorageService);
    expect(service.providerName).toBe('S3');
  });

  it('MockStorageService generates presigned upload and download URLs', async () => {
    const service = new MockStorageService();
    const upload = await service.generatePresignedUploadUrl({
      key: 'documents/test-1.pdf',
      mimeType: 'application/pdf',
      fileSize: 1024,
      expiresInSeconds: 600,
    });

    expect(upload.uploadUrl).toContain('mock-s3.local/upload/documents%2Ftest-1.pdf');
    expect(upload.s3Key).toBe('documents/test-1.pdf');
    expect(upload.expiresInSeconds).toBe(600);
    expect(upload.headers?.['Content-Type']).toBe('application/pdf');

    const download = await service.generatePresignedDownloadUrl({
      key: 'documents/test-1.pdf',
      originalFileName: 'lab-report.pdf',
      inline: true,
    });

    expect(download.downloadUrl).toContain('mock-s3.local/download/documents%2Ftest-1.pdf');
    expect(download.downloadUrl).toContain('disposition=inline');
    expect(download.downloadUrl).toContain('filename=lab-report.pdf');

    // Simulate upload & delete
    expect(await service.checkObjectExists('documents/test-1.pdf')).toBe(true);
    await service.deleteObject('documents/test-1.pdf');
    expect(await service.checkObjectExists('documents/test-1.pdf')).toBe(false);
  });
});

describe('Document Validation Schemas', () => {
  it('validates a valid clinical lab report', () => {
    const result = presignUploadSchema.safeParse({
      category: DocumentCategory.LAB_REPORT,
      fileName: 'blood-test.pdf',
      mimeType: 'application/pdf',
      fileSize: 1024 * 1024, // 1MB
    });
    expect(result.success).toBe(true);
  });

  it('rejects clinical report exceeding 10MB', () => {
    const result = presignUploadSchema.safeParse({
      category: DocumentCategory.LAB_REPORT,
      fileName: 'massive-scan.pdf',
      mimeType: 'application/pdf',
      fileSize: 11 * 1024 * 1024, // 11MB
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('exceeds maximum allowed limit of 10485760 bytes');
    }
  });

  it('rejects clinical report with unpermitted MIME type (e.g. exe or html)', () => {
    const result = presignUploadSchema.safeParse({
      category: DocumentCategory.LAB_REPORT,
      fileName: 'malicious.exe',
      mimeType: 'application/x-msdownload',
      fileSize: 1024,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('is not allowed for category');
    }
  });

  it('enforces PDF-only for DOCTOR_CREDENTIAL', () => {
    const valid = presignUploadSchema.safeParse({
      category: DocumentCategory.DOCTOR_CREDENTIAL,
      fileName: 'pmdc-license.pdf',
      mimeType: 'application/pdf',
      fileSize: 2 * 1024 * 1024, // 2MB
    });
    expect(valid.success).toBe(true);

    const invalidMime = presignUploadSchema.safeParse({
      category: DocumentCategory.DOCTOR_CREDENTIAL,
      fileName: 'pmdc-license.jpg',
      mimeType: 'image/jpeg',
      fileSize: 2 * 1024 * 1024,
    });
    expect(invalidMime.success).toBe(false);

    const invalidSize = presignUploadSchema.safeParse({
      category: DocumentCategory.DOCTOR_CREDENTIAL,
      fileName: 'pmdc-license.pdf',
      mimeType: 'application/pdf',
      fileSize: 6 * 1024 * 1024, // 6MB > 5MB limit
    });
    expect(invalidSize.success).toBe(false);
  });

  it('enforces image-only and 2MB max for AVATAR', () => {
    const validJpg = presignUploadSchema.safeParse({
      category: DocumentCategory.AVATAR,
      fileName: 'avatar.jpg',
      mimeType: 'image/jpeg',
      fileSize: 1.5 * 1024 * 1024,
    });
    expect(validJpg.success).toBe(true);

    const invalidPdf = presignUploadSchema.safeParse({
      category: DocumentCategory.AVATAR,
      fileName: 'avatar.pdf',
      mimeType: 'application/pdf',
      fileSize: 500 * 1024,
    });
    expect(invalidPdf.success).toBe(false);

    const invalidSize = presignUploadSchema.safeParse({
      category: DocumentCategory.AVATAR,
      fileName: 'huge-avatar.png',
      mimeType: 'image/png',
      fileSize: 3 * 1024 * 1024, // 3MB > 2MB limit
    });
    expect(invalidSize.success).toBe(false);
  });

  it('validates confirmUploadSchema', () => {
    const valid = confirmUploadSchema.safeParse({
      category: DocumentCategory.LAB_REPORT,
      s3Key: 'documents/123/lab.pdf',
      title: 'Blood Work Q3',
      fileName: 'lab.pdf',
      mimeType: 'application/pdf',
      fileSize: 1024,
    });
    expect(valid.success).toBe(true);
  });
});
