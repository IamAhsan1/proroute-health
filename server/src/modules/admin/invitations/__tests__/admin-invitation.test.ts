import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../../../app.js';
import { adminInvitationRepository } from '../admin-invitation.repository.js';
import { authRepository } from '../../../auth/auth.repository.js';
import { emailService } from '../../../../services/email.service.js';
import { JwtService } from '../../../auth/jwt.service.js';
import { Role, InvitationStatus } from '@prisma/client';

describe('Admin Invitation System (/api/v1/admin/invitations)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const superAdminUser = {
    id: 'uuid-superadmin-1',
    email: 'superadmin@curalink.health',
    role: Role.SUPER_ADMIN,
  };

  const regularAdminUser = {
    id: 'uuid-admin-1',
    email: 'admin@curalink.health',
    role: Role.ADMIN,
  };

  const superAdminToken = JwtService.generateTokens(superAdminUser).accessToken;
  const regularAdminToken = JwtService.generateTokens(regularAdminUser).accessToken;

  describe('POST /api/v1/admin/invitations (Super Admin Only)', () => {
    it('returns 401 Unauthorized when unauthenticated', async () => {
      const res = await request(app)
        .post('/api/v1/admin/invitations')
        .send({ email: 'newstaff@curalink.health' });

      expect(res.status).toBe(401);
    });

    it('returns 403 Forbidden when called by a regular ADMIN (not SUPER_ADMIN)', async () => {
      const res = await request(app)
        .post('/api/v1/admin/invitations')
        .set('Cookie', [`access_token=${regularAdminToken}`])
        .send({ email: 'newstaff@curalink.health' });

      expect(res.status).toBe(403);
    });

    it('returns 201 Created and sends email when called by SUPER_ADMIN', async () => {
      vi.spyOn(adminInvitationRepository, 'findUserByEmail').mockResolvedValue(null);
      vi.spyOn(adminInvitationRepository, 'findPendingByEmail').mockResolvedValue(null);
      vi.spyOn(adminInvitationRepository, 'createInvitation').mockResolvedValue({
        id: 'invite-1',
        email: 'newstaff@curalink.health',
        role: Role.ADMIN,
        token: 'token-abc-1234567890abcdef',
        status: InvitationStatus.PENDING,
        expiresAt: new Date(Date.now() + 48 * 3600 * 1000),
        invitedById: superAdminUser.id,
        acceptedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      vi.spyOn(adminInvitationRepository, 'findByToken').mockResolvedValue({
        id: 'invite-1',
        email: 'newstaff@curalink.health',
        role: Role.ADMIN,
        token: 'token-abc-1234567890abcdef',
        status: InvitationStatus.PENDING,
        expiresAt: new Date(),
        invitedById: superAdminUser.id,
        acceptedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        invitedBy: {
          id: superAdminUser.id,
          email: superAdminUser.email,
          patient: { name: 'Root Super Admin' },
        },
      });

      const emailSpy = vi.spyOn(emailService, 'sendAdminInvitationEmail').mockResolvedValue();

      const res = await request(app)
        .post('/api/v1/admin/invitations')
        .set('Cookie', [`access_token=${superAdminToken}`])
        .send({ email: 'newstaff@curalink.health' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('newstaff@curalink.health');
      expect(emailSpy).toHaveBeenCalledWith(
        'newstaff@curalink.health',
        expect.stringContaining('/admin/accept-invite?token='),
        'Root Super Admin'
      );
    });

    it('returns 409 Conflict if email is already registered', async () => {
      vi.spyOn(adminInvitationRepository, 'findUserByEmail').mockResolvedValue({
        id: 'existing-user',
        email: 'doctor@example.com',
      } as any);

      const res = await request(app)
        .post('/api/v1/admin/invitations')
        .set('Cookie', [`access_token=${superAdminToken}`])
        .send({ email: 'doctor@example.com' });

      expect(res.status).toBe(409);
      expect(res.body.error).toContain('already exists');
    });
  });

  describe('GET /api/v1/admin/invitations (Super Admin Only)', () => {
    it('returns 200 OK and lists invitations', async () => {
      vi.spyOn(adminInvitationRepository, 'listInvitations').mockResolvedValue([
        {
          id: 'invite-1',
          email: 'subadmin@curalink.health',
          role: Role.ADMIN,
          status: InvitationStatus.PENDING,
          expiresAt: new Date(),
          acceptedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          invitedById: superAdminUser.id,
          token: 'token-1',
          invitedBy: {
            id: superAdminUser.id,
            email: superAdminUser.email,
            patient: { name: 'Super Admin' },
          },
        },
      ]);

      const res = await request(app)
        .get('/api/v1/admin/invitations')
        .set('Cookie', [`access_token=${superAdminToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].email).toBe('subadmin@curalink.health');
    });
  });

  describe('GET /api/v1/admin/invitations/verify/:token (Public)', () => {
    it('returns 200 OK when invitation token is valid', async () => {
      vi.spyOn(adminInvitationRepository, 'findByToken').mockResolvedValue({
        id: 'invite-1',
        email: 'invited@curalink.health',
        role: Role.ADMIN,
        token: 'valid-token-12345678',
        status: InvitationStatus.PENDING,
        expiresAt: new Date(Date.now() + 1000 * 3600), // 1h in future
        invitedById: superAdminUser.id,
        acceptedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        invitedBy: { id: superAdminUser.id, email: superAdminUser.email, patient: null },
      });

      const res = await request(app).get('/api/v1/admin/invitations/verify/valid-token-12345678');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('invited@curalink.health');
      expect(res.body.data.role).toBe('ADMIN');
    });

    it('returns 400 Bad Request when invitation is already accepted', async () => {
      vi.spyOn(adminInvitationRepository, 'findByToken').mockResolvedValue({
        id: 'invite-1',
        email: 'invited@curalink.health',
        role: Role.ADMIN,
        token: 'used-token',
        status: InvitationStatus.ACCEPTED,
        expiresAt: new Date(Date.now() + 1000 * 3600),
        invitedById: superAdminUser.id,
        acceptedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        invitedBy: { id: superAdminUser.id, email: superAdminUser.email, patient: null },
      });

      const res = await request(app).get('/api/v1/admin/invitations/verify/used-token');

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already been accepted');
    });
  });

  describe('POST /api/v1/admin/invitations/accept (Public)', () => {
    it('successfully activates new ADMIN account and sets cookies', async () => {
      const mockInvite = {
        id: 'invite-1',
        email: 'newadmin@curalink.health',
        role: Role.ADMIN,
        token: 'valid-setup-token-12345',
        status: InvitationStatus.PENDING,
        expiresAt: new Date(Date.now() + 1000 * 3600),
        invitedById: superAdminUser.id,
        acceptedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        invitedBy: { id: superAdminUser.id, email: superAdminUser.email, patient: null },
      };

      vi.spyOn(adminInvitationRepository, 'findByToken').mockResolvedValue(mockInvite);
      vi.spyOn(adminInvitationRepository, 'findUserByEmail').mockResolvedValue(null);
      vi.spyOn(adminInvitationRepository, 'createUserFromInvitation').mockResolvedValue({
        id: 'user-new-admin-1',
        email: 'newadmin@curalink.health',
        role: Role.ADMIN,
        isEmailVerified: true,
        status: 'ACTIVE',
        passwordHash: 'hash',
        googleId: null,
        emailVerificationToken: null,
        emailVerificationExpires: null,
        passwordResetToken: null,
        passwordResetExpires: null,
        failedLoginAttempts: 0,
        lockUntil: null,
        avatarUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        patient: { id: 'patient-1', name: 'Dr. Jane Admin' },
      } as any);

      vi.spyOn(authRepository, 'createRefreshToken').mockResolvedValue({} as any);

      const res = await request(app).post('/api/v1/admin/invitations/accept').send({
        token: 'valid-setup-token-12345',
        name: 'Dr. Jane Admin',
        password: 'AdminPassword123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('ADMIN');
      expect(res.body.data.user.isEmailVerified).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();

      const cookies = res.headers['set-cookie'] as unknown as string[];
      expect(cookies.some((c) => c.includes('access_token='))).toBe(true);
    });

    it('returns 400 if password does not meet security complexity rules', async () => {
      const res = await request(app).post('/api/v1/admin/invitations/accept').send({
        token: 'valid-setup-token-12345',
        name: 'Dr. Jane Admin',
        password: 'simple',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation Error');
    });
  });
});
