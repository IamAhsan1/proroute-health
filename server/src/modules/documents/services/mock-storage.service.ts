import {
  IStorageService,
  PresignedUploadParams,
  PresignedUploadResult,
  PresignedDownloadParams,
  PresignedDownloadResult,
} from '../storage.types.js';

export class MockStorageService implements IStorageService {
  readonly providerName = 'mock';
  private storedObjects: Set<string> = new Set();

  async generatePresignedUploadUrl(params: PresignedUploadParams): Promise<PresignedUploadResult> {
    const expiresInSeconds = params.expiresInSeconds ?? 900;
    this.storedObjects.add(params.key);
    return {
      uploadUrl: `https://mock-s3.local/upload/${encodeURIComponent(params.key)}?expires=${expiresInSeconds}`,
      s3Key: params.key,
      expiresInSeconds,
      headers: {
        'Content-Type': params.mimeType,
      },
    };
  }

  async generatePresignedDownloadUrl(params: PresignedDownloadParams): Promise<PresignedDownloadResult> {
    const expiresInSeconds = params.expiresInSeconds ?? 900;
    const disposition = params.inline ? 'inline' : 'attachment';
    return {
      downloadUrl: `https://mock-s3.local/download/${encodeURIComponent(params.key)}?filename=${encodeURIComponent(
        params.originalFileName
      )}&disposition=${disposition}&expires=${expiresInSeconds}`,
      expiresInSeconds,
    };
  }

  async deleteObject(key: string): Promise<void> {
    this.storedObjects.delete(key);
  }

  async checkObjectExists(key: string): Promise<boolean> {
    return this.storedObjects.has(key);
  }

  // Testing helpers
  simulateUpload(key: string): void {
    this.storedObjects.add(key);
  }

  clear(): void {
    this.storedObjects.clear();
  }
}
