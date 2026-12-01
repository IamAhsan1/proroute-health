import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  IStorageService,
  PresignedUploadParams,
  PresignedUploadResult,
  PresignedDownloadParams,
  PresignedDownloadResult,
} from '../storage.types.js';
import { config } from '../../../config/index.js';
import { logger } from '../../../lib/logger.js';

export class S3StorageService implements IStorageService {
  readonly providerName = 'S3';
  private client: S3Client;
  private bucket: string;

  constructor(client?: S3Client, bucket?: string) {
    this.bucket = bucket || config.AWS_S3_BUCKET || 'proroute-medical-documents';

    if (client) {
      this.client = client;
    } else {
      const clientConfig: any = {
        region: config.AWS_REGION || 'us-east-1',
      };

      if (config.AWS_ACCESS_KEY_ID && config.AWS_SECRET_ACCESS_KEY) {
        clientConfig.credentials = {
          accessKeyId: config.AWS_ACCESS_KEY_ID,
          secretAccessKey: config.AWS_SECRET_ACCESS_KEY,
        };
      }

      if (config.AWS_S3_ENDPOINT) {
        clientConfig.endpoint = config.AWS_S3_ENDPOINT;
        clientConfig.forcePathStyle = true; // Required for MinIO / LocalStack
      }

      this.client = new S3Client(clientConfig);
    }
  }

  async generatePresignedUploadUrl(params: PresignedUploadParams): Promise<PresignedUploadResult> {
    const expiresIn = params.expiresInSeconds || 900; // 15 mins default

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: params.key,
      ContentType: params.mimeType,
      Metadata: params.metadata || {},
    });

    const uploadUrl = await getSignedUrl(this.client, command, { expiresIn });

    logger.debug({ key: params.key, bucket: this.bucket, expiresIn }, 'Generated S3 presigned upload URL');

    return {
      uploadUrl,
      s3Key: params.key,
      expiresInSeconds: expiresIn,
      headers: {
        'Content-Type': params.mimeType,
      },
    };
  }

  async generatePresignedDownloadUrl(params: PresignedDownloadParams): Promise<PresignedDownloadResult> {
    const expiresIn = params.expiresInSeconds || 900; // 15 mins default
    const dispositionType = params.inline ? 'inline' : 'attachment';

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: params.key,
      ResponseContentDisposition: `${dispositionType}; filename="${encodeURIComponent(params.originalFileName)}"`,
      ResponseContentType: params.mimeType,
    });

    const downloadUrl = await getSignedUrl(this.client, command, { expiresIn });

    logger.debug({ key: params.key, bucket: this.bucket, expiresIn }, 'Generated S3 presigned download URL');

    return {
      downloadUrl,
      expiresInSeconds: expiresIn,
    };
  }

  async deleteObject(key: string): Promise<void> {
    logger.info({ key, bucket: this.bucket }, 'Deleting object from S3');
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    await this.client.send(command);
  }

  async checkObjectExists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });
      await this.client.send(command);
      return true;
    } catch (err: any) {
      if (err?.$metadata?.httpStatusCode === 404 || err.name === 'NotFound') {
        return false;
      }
      throw err;
    }
  }
}
