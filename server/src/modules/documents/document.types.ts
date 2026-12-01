import { z } from 'zod';
import { DocumentCategory } from '@prisma/client';

export const ALLOWED_MIME_TYPES = {
  CLINICAL: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
  CREDENTIAL: ['application/pdf'],
  AVATAR: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

export const MAX_FILE_SIZES = {
  CLINICAL: 10 * 1024 * 1024, // 10MB
  CREDENTIAL: 5 * 1024 * 1024, // 5MB
  AVATAR: 2 * 1024 * 1024,     // 2MB
} as const;

export function getAllowedMimeTypes(category: DocumentCategory): readonly string[] {
  switch (category) {
    case DocumentCategory.DOCTOR_CREDENTIAL:
      return ALLOWED_MIME_TYPES.CREDENTIAL;
    case DocumentCategory.AVATAR:
      return ALLOWED_MIME_TYPES.AVATAR;
    case DocumentCategory.LAB_REPORT:
    case DocumentCategory.PRESCRIPTION:
    case DocumentCategory.IMAGING_XRAY:
    case DocumentCategory.OTHER:
    default:
      return ALLOWED_MIME_TYPES.CLINICAL;
  }
}

export function getMaxFileSize(category: DocumentCategory): number {
  switch (category) {
    case DocumentCategory.DOCTOR_CREDENTIAL:
      return MAX_FILE_SIZES.CREDENTIAL;
    case DocumentCategory.AVATAR:
      return MAX_FILE_SIZES.AVATAR;
    case DocumentCategory.LAB_REPORT:
    case DocumentCategory.PRESCRIPTION:
    case DocumentCategory.IMAGING_XRAY:
    case DocumentCategory.OTHER:
    default:
      return MAX_FILE_SIZES.CLINICAL;
  }
}

export const presignUploadSchema = z
  .object({
    category: z.nativeEnum(DocumentCategory),
    fileName: z.string().min(1).max(255),
    mimeType: z.string().min(1),
    fileSize: z.number().int().positive(),
    appointmentId: z.string().uuid().optional(),
    patientId: z.string().uuid().optional(),
    title: z.string().min(1).max(255).optional(),
  })
  .superRefine((data, ctx) => {
    const allowedMimes = getAllowedMimeTypes(data.category);
    if (!allowedMimes.includes(data.mimeType)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['mimeType'],
        message: `MIME type '${data.mimeType}' is not allowed for category '${data.category}'. Allowed: ${allowedMimes.join(', ')}`,
      });
    }

    const maxSize = getMaxFileSize(data.category);
    if (data.fileSize > maxSize) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fileSize'],
        message: `File size ${data.fileSize} bytes exceeds maximum allowed limit of ${maxSize} bytes (${maxSize / (1024 * 1024)}MB) for category '${data.category}'`,
      });
    }
  });

export type PresignUploadDto = z.infer<typeof presignUploadSchema>;

export const confirmUploadSchema = z.object({
  category: z.nativeEnum(DocumentCategory),
  s3Key: z.string().min(1),
  title: z.string().min(1).max(255),
  fileName: z.string().min(1).max(255),
  mimeType: z.string().min(1),
  fileSize: z.number().int().positive(),
  appointmentId: z.string().uuid().optional(),
  patientId: z.string().uuid().optional(),
});

export type ConfirmUploadDto = z.infer<typeof confirmUploadSchema>;
