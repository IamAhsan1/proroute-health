import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { Role, UserStatus, DocumentCategory } from '@prisma/client';
import { createApp } from '../../../app.js';
import { JwtService } from '../../auth/jwt.service.js';
import { documentRepository } from '../document.repository.js';
import { storageService } from '../storage.service.js';
import { prisma } from '../../../lib/prisma.js';

const APPOINTMENT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PATIENT_USER_ID = '11111111-aaaa-4aaa-8aaa-111111111111';
const OTHER_USER_ID = '22222222-bbbb-4bbb-8bbb-222222222222';
const DOCTOR_USER_ID = '33333333-cccc-4ccc-8ccc-333333333333';
const ADMIN_USER_ID = '55555555-eeee-4eee-8eee-555555555555';
const DOC_ID = '99999999-9999-4999-8999-999999999999';

function makeToken(userId: string, role: Role) {
  return JwtService.generateTokens({
    id: userId,
    email: `${userId}@example.com`,
    role,
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
  }).accessToken;
}

const mockAppointment = {
  id: APPOINTMENT_ID,
  patientId: 'patient-row-id',
  professionalId: 'prof-row-id',
  patient: {
    id: 'patient-row-id',
    userId: PATIENT_USER_ID,
  },
  professional: {
    id: 'prof-row-id',
    userId: DOCTOR_USER_ID,
  },
};

const mockClinicalDocument = {
  id: DOC_ID,
  appointmentId: APPOINTMENT_ID,
  uploadedById: PATIENT_USER_ID,
  title: 'Confidential Blood Test',
  fileName: 'blood-work.pdf',
  fileSize: 10240,
  mimeType: 'application/pdf',
  s3Key: `appointments/${APPOINTMENT_ID}/blood-work.pdf`,
  category: DocumentCategory.LAB_REPORT,
  isArchived: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  appointment: mockAppointment,
  uploadedBy: {
    id: PATIENT_USER_ID,
    email: 'patient@example.com',
    role: Role.PATIENT,
  },
};

describe('Document IDOR & Download Authorization (Plan 06-03)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('GET /api/v1/documents/:id/download-url', () => {
    it('returns 401 when unauthenticated', async () => {
      const res = await request(app).get(`/api/v1/documents/${DOC_ID}/download-url`);
      expect(res.status).toBe(401);
    });

    it('returns 404 when document does not exist', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(null);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .get(`/api/v1/documents/${DOC_ID}/download-url`)
        .set('Authorization', `Bearer ${patientToken}`);

      expect(res.status).toBe(404);
    });

    it('returns 403 when an unrelated user attempts to download medical document (IDOR Defense)', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(mockClinicalDocument as any);

      const attackerToken = makeToken(OTHER_USER_ID, Role.PATIENT);
      const res = await request(app)
        .get(`/api/v1/documents/${DOC_ID}/download-url`)
        .set('Authorization', `Bearer ${attackerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toContain('not authorized to view or download this document');
    });

    it('allows the appointment patient to download their clinical document', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(mockClinicalDocument as any);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .get(`/api/v1/documents/${DOC_ID}/download-url`)
        .set('Authorization', `Bearer ${patientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.downloadUrl).toBeDefined();
    });

    it('allows the assigned doctor on the appointment to download the clinical document', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(mockClinicalDocument as any);

      const doctorToken = makeToken(DOCTOR_USER_ID, Role.DOCTOR);
      const res = await request(app)
        .get(`/api/v1/documents/${DOC_ID}/download-url`)
        .set('Authorization', `Bearer ${doctorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.downloadUrl).toBeDefined();
    });

    it('allows system ADMIN to download any document', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(mockClinicalDocument as any);

      const adminToken = makeToken(ADMIN_USER_ID, Role.ADMIN);
      const res = await request(app)
        .get(`/api/v1/documents/${DOC_ID}/download-url`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/v1/documents/appointment/:appointmentId', () => {
    it('returns 403 when an unrelated user tries to list documents for an appointment', async () => {
      vi.spyOn(documentRepository, 'findAppointmentWithParticipants').mockResolvedValue(mockAppointment as any);

      const attackerToken = makeToken(OTHER_USER_ID, Role.PATIENT);
      const res = await request(app)
        .get(`/api/v1/documents/appointment/${APPOINTMENT_ID}`)
        .set('Authorization', `Bearer ${attackerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error).toContain('not authorized to view documents');
    });

    it('returns documents when requested by the patient', async () => {
      vi.spyOn(documentRepository, 'findAppointmentWithParticipants').mockResolvedValue(mockAppointment as any);
      vi.spyOn(documentRepository, 'findByAppointmentId').mockResolvedValue([mockClinicalDocument as any]);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .get(`/api/v1/documents/appointment/${APPOINTMENT_ID}`)
        .set('Authorization', `Bearer ${patientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe('DELETE /api/v1/documents/:id', () => {
    it('returns 403 when non-uploader tries to delete document', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(mockClinicalDocument as any);

      const attackerToken = makeToken(OTHER_USER_ID, Role.PATIENT);
      const res = await request(app)
        .delete(`/api/v1/documents/${DOC_ID}`)
        .set('Authorization', `Bearer ${attackerToken}`);

      expect(res.status).toBe(403);
    });

    it('allows uploader to archive document', async () => {
      vi.spyOn(documentRepository, 'findById').mockResolvedValue(mockClinicalDocument as any);
      const deleteStorageSpy = vi.spyOn(storageService, 'deleteObject').mockResolvedValue();
      const archiveDbSpy = vi.spyOn(documentRepository, 'archiveDocument').mockResolvedValue({
        ...mockClinicalDocument,
        isArchived: true,
      } as any);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .delete(`/api/v1/documents/${DOC_ID}`)
        .set('Authorization', `Bearer ${patientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted successfully');
      expect(deleteStorageSpy).toHaveBeenCalledWith(mockClinicalDocument.s3Key);
      expect(archiveDbSpy).toHaveBeenCalledWith(DOC_ID);
    });
  });

  describe('GET /api/v1/documents/credential/:professionalId', () => {
    const profRowId = '66666666-6666-4666-8666-666666666666';

    it('returns 403 if unrelated user tries to access doctor credentials', async () => {
      vi.spyOn(prisma.professional, 'findUnique').mockResolvedValue({
        id: profRowId,
        userId: DOCTOR_USER_ID,
        credentialDocumentUrl: `credentials/${DOCTOR_USER_ID}/license.pdf`,
      } as any);

      const attackerToken = makeToken(OTHER_USER_ID, Role.PATIENT);
      const res = await request(app)
        .get(`/api/v1/documents/credential/${profRowId}`)
        .set('Authorization', `Bearer ${attackerToken}`);

      expect(res.status).toBe(403);
    });

    it('allows Admin to view doctor credential PDF', async () => {
      vi.spyOn(prisma.professional, 'findUnique').mockResolvedValue({
        id: profRowId,
        userId: DOCTOR_USER_ID,
        credentialDocumentUrl: `credentials/${DOCTOR_USER_ID}/license.pdf`,
        licenseNumber: 'PMDC-12345',
      } as any);

      const adminToken = makeToken(ADMIN_USER_ID, Role.ADMIN);
      const res = await request(app)
        .get(`/api/v1/documents/credential/${profRowId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.downloadUrl).toBeDefined();
    });
  });
});
