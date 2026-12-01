import { Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../auth/auth.types.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { documentService, DocumentService } from './document.service.js';
import { presignUploadSchema, confirmUploadSchema } from './document.types.js';

const idParamSchema = z.object({
  id: z.string().uuid('Invalid document ID'),
});

const appointmentIdParamSchema = z.object({
  appointmentId: z.string().uuid('Invalid appointment ID'),
});

const professionalIdParamSchema = z.object({
  professionalId: z.string().uuid('Invalid professional ID'),
});

const userIdParamSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

const downloadQuerySchema = z.object({
  inline: z.enum(['true', 'false']).optional().transform((v) => v !== 'false'),
});

export class DocumentController {
  constructor(private service: DocumentService = documentService) {}

  public presignUpload = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const input = presignUploadSchema.parse(req.body);
    const result = await this.service.requestPresignedUpload(
      {
        id: req.user!.id,
        email: req.user!.email,
        role: req.user!.role,
      },
      input
    );

    res.status(200).json({
      success: true,
      data: result,
      message: 'Presigned upload URL generated successfully',
    });
  });

  public confirmUpload = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const input = confirmUploadSchema.parse(req.body);
    const document = await this.service.confirmUpload(
      {
        id: req.user!.id,
        email: req.user!.email,
        role: req.user!.role,
      },
      input
    );

    res.status(201).json({
      success: true,
      data: document,
      message: 'Document uploaded and confirmed successfully',
    });
  });

  public getDownloadUrl = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const { inline } = downloadQuerySchema.parse(req.query);

    const result = await this.service.getPresignedDownloadUrl(
      {
        id: req.user!.id,
        email: req.user!.email,
        role: req.user!.role,
      },
      id,
      inline
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  public getAppointmentDocuments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { appointmentId } = appointmentIdParamSchema.parse(req.params);

    const documents = await this.service.getAppointmentDocuments(
      {
        id: req.user!.id,
        email: req.user!.email,
        role: req.user!.role,
      },
      appointmentId
    );

    res.status(200).json({
      success: true,
      data: documents,
    });
  });

  public archiveDocument = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = idParamSchema.parse(req.params);

    await this.service.archiveDocument(
      {
        id: req.user!.id,
        email: req.user!.email,
        role: req.user!.role,
      },
      id
    );

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
    });
  });

  public getDoctorCredentialUrl = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { professionalId } = professionalIdParamSchema.parse(req.params);

    const result = await this.service.getDoctorCredentialDownloadUrl(
      {
        id: req.user!.id,
        email: req.user!.email,
        role: req.user!.role,
      },
      professionalId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  public getUserAvatarUrl = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { userId } = userIdParamSchema.parse(req.params);

    const result = await this.service.getUserAvatarDownloadUrl(userId);

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  public deleteUserAvatar = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.service.deleteUserAvatar({
      id: req.user!.id,
      email: req.user!.email,
      role: req.user!.role,
    });
    res.status(200).json(result);
  });
}

export const documentController = new DocumentController();
