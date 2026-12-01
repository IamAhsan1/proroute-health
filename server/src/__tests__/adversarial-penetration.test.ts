import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { authRepository } from '../modules/auth/auth.repository.js';
import { adminInvitationRepository } from '../modules/admin/invitations/admin-invitation.repository.js';
import { documentRepository } from '../modules/documents/document.repository.js';
import { professionalRepository } from '../modules/professionals/professional.repository.js';
import { appointmentRepository } from '../modules/appointments/appointment.repository.js';
import { JwtService } from '../modules/auth/jwt.service.js';
import { Role, UserStatus, VerificationStatus, InvitationStatus } from '@prisma/client';

describe('CuraLink Adversarial Red-Team & Penetration Tests', () => {
  const app = createApp();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // Test Actors
  const patientA = {
    id: 'user-patient-a',
    email: 'patient.a@example.com',
    role: Role.PATIENT,
  };
  const patientB = {
    id: 'user-patient-b',
    email: 'patient.b@example.com',
    role: Role.PATIENT,
  };
  const doctorUser = {
    id: 'user-doctor-1',
    email: 'doctor.1@curalink.health',
    role: Role.DOCTOR,
  };
  const adminUser = {
    id: 'user-admin-1',
    email: 'admin.ops@curalink.health',
    role: Role.ADMIN,
  };

  const patientAToken = JwtService.generateTokens(patientA).accessToken;
  const patientBToken = JwtService.generateTokens(patientB).accessToken;
  const doctorToken = JwtService.generateTokens(doctorUser).accessToken;
  const adminToken = JwtService.generateTokens(adminUser).accessToken;

  /* ==========================================================================
     VECTOR 1: Privilege Escalation & Gateway Security
     ========================================================================== */
  describe('Vector 1: Privilege Escalation & Administrative Bypasses', () => {
    it('ATTACK 1.1: Blocks public registration attempt with role: "ADMIN"', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'hacker@curalink.health',
          password: 'Password123!',
          name: 'Hacker',
          role: 'ADMIN',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Validation Error');
    });

    it('ATTACK 1.2: Blocks public registration attempt with role: "SUPER_ADMIN"', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'hacker@curalink.health',
          password: 'Password123!',
          name: 'Hacker',
          role: 'SUPER_ADMIN',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Validation Error');
    });

    it('ATTACK 1.3: Blocks PATIENT from authenticating via /api/v1/auth/admin/login', async () => {
      vi.spyOn(authRepository, 'findUserByEmail').mockResolvedValue({
        id: patientA.id,
        email: patientA.email,
        passwordHash: 'hash',
        role: Role.PATIENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        failedLoginAttempts: 0,
        lockUntil: null,
      } as any);
      vi.spyOn(authRepository, 'incrementFailedLoginAttempts').mockResolvedValue({} as any);

      const res = await request(app)
        .post('/api/v1/auth/admin/login')
        .send({
          email: patientA.email,
          password: 'ValidPassword123!',
        });

      expect([401, 403, 404]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });

    it('ATTACK 1.4: Blocks regular ADMIN from sending invitations (SUPER_ADMIN privilege strictly required)', async () => {
      const res = await request(app)
        .post('/api/v1/admin/invitations')
        .set('Cookie', [`access_token=${adminToken}`])
        .send({ email: 'newadmin@curalink.health' });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Forbidden');
    });

    it('ATTACK 1.5: Rejects replay of an already-accepted invitation token', async () => {
      vi.spyOn(adminInvitationRepository, 'findByToken').mockResolvedValue({
        id: 'invite-1',
        email: 'accepted@curalink.health',
        role: Role.ADMIN,
        token: 'used-token-1234567890abcdef',
        status: InvitationStatus.ACCEPTED,
        expiresAt: new Date(Date.now() + 1000 * 3600),
        invitedById: 'super-admin-id',
        acceptedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        invitedBy: { id: 'super-admin-id', email: 'root@curalink.health', patient: null },
      });

      const res = await request(app).post('/api/v1/admin/invitations/accept').send({
        token: 'used-token-1234567890abcdef',
        name: 'Attacker Replay',
        password: 'SecurePassword123!',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already been accepted');
    });

    it('ATTACK 1.6: Rejects fabricated or guessed invitation token', async () => {
      vi.spyOn(adminInvitationRepository, 'findByToken').mockResolvedValue(null);

      const res = await request(app).get('/api/v1/admin/invitations/verify/totally-fabricated-token-string');

      expect(res.status).toBe(404);
      expect(res.body.error).toContain('token not found or invalid');
    });
  });

  /* ==========================================================================
     VECTOR 2: IDOR / BOLA (Insecure Direct Object References)
     ========================================================================== */
  describe('Vector 2: IDOR & Cross-User Data Tampering', () => {
    it('ATTACK 2.1: Blocks Patient B from downloading Patient A private medical document', async () => {
      const validDocUuid = '00000000-0000-0000-0000-000000000001';
      vi.spyOn(documentRepository, 'findById').mockResolvedValue({
        id: validDocUuid,
        uploadedById: patientA.id,
        appointmentId: null,
        title: 'Confidential Blood Test',
        fileName: 'blood.pdf',
        fileSize: 1024,
        mimeType: 'application/pdf',
        s3Key: `documents/${patientA.id}/blood.pdf`,
        category: 'LAB_REPORT',
        isArchived: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        appointment: null,
      } as any);

      const res = await request(app)
        .get(`/api/v1/documents/${validDocUuid}/download-url`)
        .set('Cookie', [`access_token=${patientBToken}`]);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/authorized|permission/);
    });

    it('ATTACK 2.2: Blocks Patient B from accessing or cancelling Patient A appointment', async () => {
      const validApptUuid = '00000000-0000-0000-0000-000000000002';
      vi.spyOn(appointmentRepository, 'findByIdWithParticipants').mockResolvedValue({
        id: validApptUuid,
        patientId: 'patient-a-profile-id',
        professionalId: 'prof-1',
        slotStartTime: new Date(),
        slotEndTime: new Date(),
        status: 'PENDING',
        patient: { userId: patientA.id, user: { email: patientA.email } },
        professional: { userId: doctorUser.id },
      } as any);

      const res = await request(app)
        .patch(`/api/v1/appointments/${validApptUuid}/cancel`)
        .set('Cookie', [`access_token=${patientBToken}`])
        .send({ cancellationReason: 'Malicious cancellation' });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('ATTACK 2.3: Blocks Doctor from altering verificationStatus or verifiedAt via PATCH /api/professionals/me', async () => {
      vi.spyOn(professionalRepository, 'findByUserId').mockResolvedValue({
        id: 'prof-doc-1',
        userId: doctorUser.id,
        name: 'Dr. John',
        verificationStatus: VerificationStatus.PENDING,
        specialtyId: '00000000-0000-0000-0000-000000000003',
        consultationFee: null,
        bio: null,
        licenseNumber: 'MD-111',
        medicalBoard: 'State Board',
        yearsOfExperience: 5,
        credentialDocumentUrl: null,
        rejectionReason: null,
        verifiedAt: null,
        timezone: 'Asia/Karachi',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const updateSpy = vi.spyOn(professionalRepository, 'updateProfile').mockResolvedValue({
        id: 'prof-doc-1',
        userId: doctorUser.id,
        name: 'Dr. John',
        verificationStatus: VerificationStatus.PENDING, // Remains PENDING
        verifiedAt: null,
      } as any);

      const res = await request(app)
        .patch('/api/v1/professionals/me')
        .set('Cookie', [`access_token=${doctorToken}`])
        .send({
          name: 'Dr. John',
          verificationStatus: 'APPROVED', // Malicious attempt to self-approve
          verifiedAt: new Date(),
        });

      // Zod schema must ignore or strip verificationStatus
      if (updateSpy.mock.calls.length > 0) {
        const passedInput = updateSpy.mock.calls[0][1];
        expect((passedInput as any).verificationStatus).toBeUndefined();
        expect((passedInput as any).verifiedAt).toBeUndefined();
      }
    });

    it('ATTACK 2.4: Blocks Patient from mutating Doctor availability schedule', async () => {
      const res = await request(app)
        .put('/api/v1/doctor/availability')
        .set('Cookie', [`access_token=${patientAToken}`])
        .send({
          availabilities: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
          ],
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  /* ==========================================================================
     VECTOR 3: Malicious File Upload & S3 Path Traversal Attacks
     ========================================================================== */
  describe('Vector 3: Malicious S3 Uploads & Path Traversal', () => {
    it('ATTACK 3.1: Rejects dangerous executable MIME type (application/x-msdownload)', async () => {
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Cookie', [`access_token=${patientAToken}`])
        .send({
          title: 'Trojan Payload',
          fileName: 'malware.exe',
          fileSize: 1024,
          mimeType: 'application/x-msdownload',
          category: 'LAB_REPORT',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('ATTACK 3.2: Rejects executable script MIME type (text/javascript or application/x-sh)', async () => {
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Cookie', [`access_token=${patientAToken}`])
        .send({
          title: 'Exploit Script',
          fileName: 'exploit.sh',
          fileSize: 1024,
          mimeType: 'application/x-sh',
          category: 'LAB_REPORT',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('ATTACK 3.3: Rejects oversized file (> 20 MB)', async () => {
      const res = await request(app)
        .post('/api/v1/documents/presign-upload')
        .set('Cookie', [`access_token=${patientAToken}`])
        .send({
          title: 'Giant File',
          fileName: 'giant.pdf',
          fileSize: 25 * 1024 * 1024, // 25 MB
          mimeType: 'application/pdf',
          category: 'LAB_REPORT',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Validation Error');
    });

    it('ATTACK 3.4: Rejects path traversal and cross-user S3 key in confirmUpload', async () => {
      // Patient A attempts to confirm an upload pointing to Patient B's folder
      const res = await request(app)
        .post('/api/v1/documents/confirm')
        .set('Cookie', [`access_token=${patientAToken}`])
        .send({
          s3Key: `documents/${patientB.id}/hijacked.pdf`,
          title: 'Hijacked File',
          fileName: 'hijacked.pdf',
          fileSize: 1024,
          mimeType: 'application/pdf',
          category: 'LAB_REPORT',
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toMatch(/Invalid storage key|Unauthorized document path/);
    });
  });

  /* ==========================================================================
     VECTOR 4: Injection & Input Robustness
     ========================================================================== */
  describe('Vector 4: Injection & Query Robustness', () => {
    it('ATTACK 4.1: Gracefully handles SQL injection payload in specialty query without crashing', async () => {
      const res = await request(app).get("/api/v1/doctors?specialty=' OR '1'='1; --");

      // Must return standard JSON error or empty list, never 500 crash
      expect(res.status).not.toBe(500);
      expect(res.body).toBeDefined();
    });

    it('ATTACK 4.2: Handles malformed UUID in route parameter without crashing or leaking stack trace', async () => {
      const res = await request(app).get('/api/v1/doctors/not-a-valid-uuid');

      expect(res.status).not.toBe(500);
      // Even if 404 or 400, response must be structured
      expect(res.body.success).toBe(false);
    });

    it('ATTACK 4.3: Handles malformed JSON payload gracefully (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"email": "broken-json,');

      expect(res.status).toBe(400);
    });
  });
});
