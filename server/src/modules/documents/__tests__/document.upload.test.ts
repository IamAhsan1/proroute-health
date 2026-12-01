import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { Role, UserStatus, DocumentCategory } from '@prisma/client';
import { createApp } from '../../../app.js';
import { JwtService } from '../../auth/jwt.service.js';
import { documentRepository } from '../document.repository.js';
import { prisma } from '../../../lib/prisma.js';

const APPOINTMENT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PATIENT_USER_ID = '11111111-aaaa-4aaa-8aaa-111111111111';
const OTHER_PATIENT_USER_ID = '22222222-bbbb-4bbb-8bbb-222222222222';
const DOCTOR_USER_ID = '33333333-cccc-4ccc-8ccc-333333333333';
const ADMIN_USER_ID = '55555555-eeee-4eee-8eee-555555555555';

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

describe('Document Upload Endpoints (Plan 06-02)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('POST /api/v1/documents/presign-upload', () => {
    it('returns 401 when no token is provided', async () => {
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .send({
          category: DocumentCategory.LAB_REPORT,
          fileName: 'report.pdf',
          mimeType: 'application/pdf',
          fileSize: 1024,
        });

      expect(res.status).toBe(401);
    });

    it('returns 400 when MIME type is not allowed for category', async () => {
      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.LAB_REPORT,
          fileName: 'script.exe',
          mimeType: 'application/x-msdownload',
          fileSize: 1024,
        });

      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body)).toContain('MIME type');
    });

    it('returns 403 when Patient attempts to presign upload DOCTOR_CREDENTIAL', async () => {
      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.DOCTOR_CREDENTIAL,
          fileName: 'license.pdf',
          mimeType: 'application/pdf',
          fileSize: 1024 * 1024,
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain('Only healthcare professionals');
    });

    it('returns 403 when an unrelated patient attempts to presign upload for an appointment', async () => {
      vi.spyOn(documentRepository, 'findAppointmentWithParticipants').mockResolvedValue(mockAppointment as any);

      const otherToken = makeToken(OTHER_PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          category: DocumentCategory.LAB_REPORT,
          fileName: 'test.pdf',
          mimeType: 'application/pdf',
          fileSize: 1024,
          appointmentId: APPOINTMENT_ID,
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain('not authorized to upload documents for this appointment');
    });

    it('generates presigned upload URL successfully for authorized patient on appointment', async () => {
      vi.spyOn(documentRepository, 'findAppointmentWithParticipants').mockResolvedValue(mockAppointment as any);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.LAB_REPORT,
          fileName: 'blood-test.pdf',
          mimeType: 'application/pdf',
          fileSize: 50000,
          appointmentId: APPOINTMENT_ID,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.uploadUrl).toBeDefined();
      expect(res.body.data.s3Key).toContain(`appointments/${APPOINTMENT_ID}/`);
      expect(res.body.data.s3Key).toContain('blood-test.pdf');
    });

    it('generates presigned upload URL for Doctor uploading DOCTOR_CREDENTIAL', async () => {
      const doctorToken = makeToken(DOCTOR_USER_ID, Role.DOCTOR);
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          category: DocumentCategory.DOCTOR_CREDENTIAL,
          fileName: 'pmdc-license.pdf',
          mimeType: 'application/pdf',
          fileSize: 1024 * 1024,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.s3Key).toContain(`credentials/${DOCTOR_USER_ID}/`);
    });

    it('generates presigned upload URL for user uploading AVATAR', async () => {
      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.AVATAR,
          fileName: 'me.jpg',
          mimeType: 'image/jpeg',
          fileSize: 200 * 1024,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.s3Key).toContain(`avatars/${PATIENT_USER_ID}/`);
    });
  });

  describe('POST /api/v1/documents/confirm', () => {
    it('returns 403 if s3Key does not match authorized scope', async () => {
      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/confirm')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.AVATAR,
          s3Key: `avatars/${OTHER_PATIENT_USER_ID}/stolen.jpg`,
          title: 'My Avatar',
          fileName: 'stolen.jpg',
          mimeType: 'image/jpeg',
          fileSize: 1024,
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain('Invalid storage key');
    });

    it('returns 403 if general document s3Key does not match user documents prefix', async () => {
      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/confirm')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.LAB_REPORT,
          s3Key: `documents/${OTHER_PATIENT_USER_ID}/stolen-report.pdf`,
          title: 'My Report',
          fileName: 'stolen-report.pdf',
          mimeType: 'application/pdf',
          fileSize: 1024,
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain('Invalid storage key');
    });

    it('persists record and returns 201 on valid confirmation', async () => {
      vi.spyOn(documentRepository, 'createDocument').mockResolvedValue({
        id: 'doc-1234',
        appointmentId: null,
        patientId: null,
        uploadedById: PATIENT_USER_ID,
        title: 'Profile Picture',
        fileName: 'avatar.png',
        fileSize: 2048,
        mimeType: 'image/png',
        s3Key: `avatars/${PATIENT_USER_ID}/uuid-avatar.png`,
        category: DocumentCategory.AVATAR,
        isArchived: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      vi.spyOn(documentRepository, 'updateUserAvatar').mockResolvedValue({
        id: PATIENT_USER_ID,
        email: 'pat@example.com',
        avatarUrl: `avatars/${PATIENT_USER_ID}/uuid-avatar.png`,
      } as any);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .post('/api/v1/documents/confirm')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          category: DocumentCategory.AVATAR,
          s3Key: `avatars/${PATIENT_USER_ID}/uuid-avatar.png`,
          title: 'Profile Picture',
          fileName: 'avatar.png',
          mimeType: 'image/png',
          fileSize: 2048,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('doc-1234');
    });
  });

  describe('DELETE /api/v1/documents/avatar', () => {
    it('returns 401 Unauthorized for unauthenticated requests', async () => {
      const res = await request(app).delete('/api/v1/documents/avatar');
      expect(res.status).toBe(401);
    });

    it('successfully removes profile picture and sets avatarUrl to null', async () => {
      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: PATIENT_USER_ID,
        avatarUrl: `avatars/${PATIENT_USER_ID}/some-key.jpg`,
      } as any);

      const removeSpy = vi.spyOn(documentRepository, 'removeUserAvatar').mockResolvedValue({
        id: PATIENT_USER_ID,
        email: 'pat@example.com',
        avatarUrl: null,
      } as any);

      const patientToken = makeToken(PATIENT_USER_ID, Role.PATIENT);
      const res = await request(app)
        .delete('/api/v1/documents/avatar')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Profile picture removed successfully');
      expect(removeSpy).toHaveBeenCalledWith(PATIENT_USER_ID);
    });
  });
});
