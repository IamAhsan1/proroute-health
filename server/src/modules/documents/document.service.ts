import crypto from 'crypto';
import { Role, DocumentCategory, MedicalDocument } from '@prisma/client';
import { documentRepository, DocumentRepository } from './document.repository.js';
import { storageService, IStorageService } from './storage.service.js';
import { PresignUploadDto, ConfirmUploadDto } from './document.types.js';
import { ForbiddenError, NotFoundError } from '../../utils/apiErrors.js';
import { prisma } from '../../lib/prisma.js';

export interface AuthUserContext {
  id: string;
  email: string;
  role: Role;
}

export class DocumentService {
  constructor(
    private repo: DocumentRepository = documentRepository,
    private storage: IStorageService = storageService
  ) {}

  private sanitizeFileName(name: string): string {
    return name.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  async requestPresignedUpload(user: AuthUserContext, dto: PresignUploadDto) {
    // 1. Role and authorization validation
    if (dto.category === DocumentCategory.DOCTOR_CREDENTIAL) {
      if (user.role !== Role.DOCTOR && user.role !== Role.ADMIN) {
        throw new ForbiddenError('Only healthcare professionals can upload doctor credentials');
      }
    }

    if (dto.appointmentId) {
      const appointment = await this.repo.findAppointmentWithParticipants(dto.appointmentId);
      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      const isPatient = appointment.patient.userId === user.id;
      const isDoctor = appointment.professional.userId === user.id;
      const isAdmin = user.role === Role.ADMIN;

      if (!isPatient && !isDoctor && !isAdmin) {
        throw new ForbiddenError('You are not authorized to upload documents for this appointment');
      }
    }

    // 2. Generate secure namespaced S3 key
    const safeName = this.sanitizeFileName(dto.fileName);
    const uuid = crypto.randomUUID();
    let s3Key: string;

    if (dto.category === DocumentCategory.DOCTOR_CREDENTIAL) {
      s3Key = `credentials/${user.id}/${uuid}-${safeName}`;
    } else if (dto.category === DocumentCategory.AVATAR) {
      s3Key = `avatars/${user.id}/${uuid}-${safeName}`;
    } else if (dto.appointmentId) {
      s3Key = `appointments/${dto.appointmentId}/${uuid}-${safeName}`;
    } else {
      s3Key = `documents/${user.id}/${uuid}-${safeName}`;
    }

    // 3. Generate presigned upload URL from storage service
    const presignedResult = await this.storage.generatePresignedUploadUrl({
      key: s3Key,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
      expiresInSeconds: 900,
    });

    return {
      uploadUrl: presignedResult.uploadUrl,
      s3Key: presignedResult.s3Key,
      expiresInSeconds: presignedResult.expiresInSeconds,
      headers: presignedResult.headers,
    };
  }

  async confirmUpload(user: AuthUserContext, dto: ConfirmUploadDto): Promise<MedicalDocument> {
    // 1. Verify authorization
    if (dto.category === DocumentCategory.DOCTOR_CREDENTIAL) {
      if (user.role !== Role.DOCTOR && user.role !== Role.ADMIN) {
        throw new ForbiddenError('Only healthcare professionals can confirm credential uploads');
      }
    }

    let patientId: string | undefined = dto.patientId;

    if (dto.appointmentId) {
      const appointment = await this.repo.findAppointmentWithParticipants(dto.appointmentId);
      if (!appointment) {
        throw new NotFoundError('Appointment not found');
      }

      const isPatient = appointment.patient.userId === user.id;
      const isDoctor = appointment.professional.userId === user.id;
      const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN;

      if (!isPatient && !isDoctor && !isAdmin) {
        throw new ForbiddenError('You are not authorized to attach documents to this appointment');
      }
      patientId = appointment.patientId;
    } else if (!patientId && user.role === Role.PATIENT) {
      const patient = await this.repo.findPatientByUserId(user.id);
      if (patient) {
        patientId = patient.id;
      }
    }

    // 2. Security validation: Ensure s3Key matches authorized scope
    if (dto.category === DocumentCategory.DOCTOR_CREDENTIAL) {
      if (user.role !== Role.DOCTOR && user.role !== Role.ADMIN && user.role !== Role.SUPER_ADMIN) {
        throw new ForbiddenError('Only healthcare professionals can confirm credential uploads');
      }
    } else if (dto.category === DocumentCategory.AVATAR) {
      if (!dto.s3Key.startsWith(`avatars/${user.id}/`) && user.role !== Role.ADMIN && user.role !== Role.SUPER_ADMIN) {
        throw new ForbiddenError('Invalid storage key for avatar upload');
      }
    } else if (dto.appointmentId) {
      if (!dto.s3Key.startsWith(`appointments/${dto.appointmentId}/`)) {
        throw new ForbiddenError('Invalid storage key for appointment document');
      }
    } else {
      if (!dto.s3Key.startsWith(`documents/${user.id}/`) && user.role !== Role.ADMIN && user.role !== Role.SUPER_ADMIN) {
        throw new ForbiddenError('Invalid storage key for document upload');
      }
    }

    // 3. Create document record in database
    const document = await this.repo.createDocument({
      appointmentId: dto.appointmentId,
      patientId,
      uploadedById: user.id,
      title: dto.title,
      fileName: dto.fileName,
      fileSize: dto.fileSize,
      mimeType: dto.mimeType,
      s3Key: dto.s3Key,
      category: dto.category,
    });

    // 4. Update profile references if relevant
    if (dto.category === DocumentCategory.AVATAR) {
      await this.repo.updateUserAvatar(user.id, dto.s3Key);
    } else if (dto.category === DocumentCategory.DOCTOR_CREDENTIAL && user.role === Role.DOCTOR) {
      await this.repo.updateDoctorCredential(user.id, dto.s3Key);
    }

    return document;
  }

  async getPresignedDownloadUrl(user: AuthUserContext, documentId: string, inline = true) {
    const document = await this.repo.findById(documentId);
    if (!document || document.isArchived) {
      throw new NotFoundError('Document not found or has been archived');
    }

    // IDOR / BOLA Authorization check:
    const isUploader = document.uploadedById === user.id;
    const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN;

    let isAuthorized = isUploader || isAdmin;

    if (!isAuthorized && document.appointment) {
      const isPatient = document.appointment.patient.userId === user.id;
      const isDoctor = document.appointment.professional.userId === user.id;
      if (isPatient || isDoctor) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized && document.patient) {
      if (document.patient.userId === user.id) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      throw new ForbiddenError('You are not authorized to view or download this document');
    }

    const downloadResult = await this.storage.generatePresignedDownloadUrl({
      key: document.s3Key,
      originalFileName: document.fileName,
      mimeType: document.mimeType,
      inline,
      expiresInSeconds: 900,
    });

    return {
      downloadUrl: downloadResult.downloadUrl,
      fileName: document.fileName,
      mimeType: document.mimeType,
      expiresInSeconds: downloadResult.expiresInSeconds,
      document,
    };
  }

  async getAppointmentDocuments(user: AuthUserContext, appointmentId: string) {
    const appointment = await this.repo.findAppointmentWithParticipants(appointmentId);
    if (!appointment) {
      throw new NotFoundError('Appointment not found');
    }

    const isPatient = appointment.patient.userId === user.id;
    const isDoctor = appointment.professional.userId === user.id;
    const isAdmin = user.role === Role.ADMIN;

    if (!isPatient && !isDoctor && !isAdmin) {
      throw new ForbiddenError('You are not authorized to view documents for this appointment');
    }

    return this.repo.findByAppointmentId(appointmentId);
  }

  async archiveDocument(user: AuthUserContext, documentId: string) {
    const document = await this.repo.findById(documentId);
    if (!document || document.isArchived) {
      throw new NotFoundError('Document not found');
    }

    const isUploader = document.uploadedById === user.id;
    const isAdmin = user.role === Role.ADMIN;

    if (!isUploader && !isAdmin) {
      throw new ForbiddenError('You are not authorized to archive or delete this document');
    }

    // Delete active object in storage service
    await this.storage.deleteObject(document.s3Key);

    // Soft-delete in database for audit trail
    return this.repo.archiveDocument(documentId);
  }

  async getDoctorCredentialDownloadUrl(user: AuthUserContext, professionalId: string) {
    const professional = await prisma.professional.findUnique({
      where: { id: professionalId },
    });

    if (!professional || !professional.credentialDocumentUrl) {
      throw new NotFoundError('Doctor credential document not found');
    }

    const isSelf = professional.userId === user.id;
    const isAdmin = user.role === Role.ADMIN;

    if (!isSelf && !isAdmin) {
      throw new ForbiddenError('Only the doctor or an administrator can view credential documents');
    }

    // If it's an S3 key (not a legacy external http link), generate presigned read URL
    const s3Key = professional.credentialDocumentUrl;
    if (s3Key.startsWith('http://') || s3Key.startsWith('https://')) {
      return {
        downloadUrl: s3Key,
        expiresInSeconds: 0,
      };
    }

    const downloadResult = await this.storage.generatePresignedDownloadUrl({
      key: s3Key,
      originalFileName: `pmdc-license-${professional.licenseNumber || 'doc'}.pdf`,
      mimeType: 'application/pdf',
      inline: true,
      expiresInSeconds: 900,
    });

    return downloadResult;
  }

  async getUserAvatarDownloadUrl(userId: string) {
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    if (!targetUser || !targetUser.avatarUrl) {
      throw new NotFoundError('Avatar not found');
    }

    // If external URL (e.g. Google profile photo), return as-is
    if (targetUser.avatarUrl.startsWith('http://') || targetUser.avatarUrl.startsWith('https://')) {
      return {
        avatarUrl: targetUser.avatarUrl,
        expiresInSeconds: 0,
      };
    }

    // Otherwise generate presigned read URL for avatar
    const downloadResult = await this.storage.generatePresignedDownloadUrl({
      key: targetUser.avatarUrl,
      originalFileName: 'avatar.webp',
      inline: true,
      expiresInSeconds: 3600, // 1 hour
    });

    return {
      avatarUrl: downloadResult.downloadUrl,
      expiresInSeconds: downloadResult.expiresInSeconds,
    };
  }

  async deleteUserAvatar(user: AuthUserContext) {
    const targetUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { avatarUrl: true },
    });

    if (!targetUser || !targetUser.avatarUrl) {
      return { success: true, message: 'No avatar to remove' };
    }

    const currentKey = targetUser.avatarUrl;

    // Purge from storage if it's a managed S3 object key
    if (!currentKey.startsWith('http://') && !currentKey.startsWith('https://')) {
      try {
        await this.storage.deleteObject(currentKey);
      } catch {
        // Proceed gracefully if object is already purged
      }
    }

    await this.repo.removeUserAvatar(user.id);
    return { success: true, message: 'Profile picture removed successfully' };
  }
}

export const documentService = new DocumentService();
