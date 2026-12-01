export interface PresignedUploadParams {
  key: string;
  mimeType: string;
  fileSize: number;
  expiresInSeconds?: number;
  metadata?: Record<string, string>;
}

export interface PresignedUploadResult {
  uploadUrl: string;
  s3Key: string;
  expiresInSeconds: number;
  headers?: Record<string, string>;
}

export interface PresignedDownloadParams {
  key: string;
  originalFileName: string;
  mimeType?: string;
  expiresInSeconds?: number;
  inline?: boolean;
}

export interface PresignedDownloadResult {
  downloadUrl: string;
  expiresInSeconds: number;
}

export interface IStorageService {
  readonly providerName: string;
  generatePresignedUploadUrl(params: PresignedUploadParams): Promise<PresignedUploadResult>;
  generatePresignedDownloadUrl(params: PresignedDownloadParams): Promise<PresignedDownloadResult>;
  deleteObject(key: string): Promise<void>;
  checkObjectExists?(key: string): Promise<boolean>;
}
