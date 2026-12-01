import { prisma } from '../../lib/prisma.js';
import { MedicalDocument, DocumentCategory } from '@prisma/client';

export interface CreateDocumentInput {
  appointmentId?: string;
  patientId?: string;
  uploadedById: string;
  title: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  s3Key: string;
  category: DocumentCategory;
}

export class DocumentRepository {
  async createDocument(data: CreateDocumentInput): Promise<MedicalDocument> {
    return prisma.medicalDocument.create({
      data: {
        appointmentId: data.appointmentId,
        patientId: data.patientId,
        uploadedById: data.uploadedById,
        title: data.title,
        fileName: data.fileName,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        s3Key: data.s3Key,
        category: data.category,
      },
    });
  }

  async findById(id: string) {
    return prisma.medicalDocument.findUnique({
      where: { id },
      include: {
        patient: true,
        appointment: {
          include: {
            patient: true,
            professional: true,
          },
        },
        uploadedBy: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findByAppointmentId(appointmentId: string): Promise<MedicalDocument[]> {
    return prisma.medicalDocument.findMany({
      where: {
        appointmentId,
        isArchived: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByUploadedById(userId: string): Promise<MedicalDocument[]> {
    return prisma.medicalDocument.findMany({
      where: {
        uploadedById: userId,
        isArchived: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async archiveDocument(id: string): Promise<MedicalDocument> {
    return prisma.medicalDocument.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  async deleteDocument(id: string): Promise<MedicalDocument> {
    return prisma.medicalDocument.delete({
      where: { id },
    });
  }

  async findAppointmentWithParticipants(appointmentId: string) {
    return prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: true,
        professional: true,
      },
    });
  }

  async findPatientByUserId(userId: string) {
    return prisma.patient.findUnique({
      where: { userId },
    });
  }

  async updateUserAvatar(userId: string, avatarUrl: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
      select: { id: true, email: true, avatarUrl: true },
    });
  }

  async removeUserAvatar(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
      select: { id: true, email: true, avatarUrl: true },
    });
  }

  async updateDoctorCredential(userId: string, credentialDocumentUrl: string) {
    return prisma.professional.update({
      where: { userId },
      data: { credentialDocumentUrl },
    });
  }
}

export const documentRepository = new DocumentRepository();
