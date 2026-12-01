import { IStorageService } from './storage.types.js';
import { S3StorageService } from './services/s3-storage.service.js';
import { MockStorageService } from './services/mock-storage.service.js';
import { config } from '../../config/index.js';
import { logger } from '../../lib/logger.js';

export class StorageServiceFactory {
  static create(provider?: 's3' | 'mock'): IStorageService {
    const selectedProvider = provider || config.STORAGE_PROVIDER;

    if (selectedProvider === 's3') {
      logger.info('Initializing S3StorageService');
      return new S3StorageService();
    }

    logger.info('Initializing MockStorageService');
    return new MockStorageService();
  }
}

export const storageService = StorageServiceFactory.create();
export * from './storage.types.js';
