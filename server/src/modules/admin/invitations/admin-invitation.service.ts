import crypto from 'crypto';
import { Role, InvitationStatus } from '@prisma/client';
import { adminInvitationRepository, AdminInvitationRepository } from './admin-invitation.repository.js';
import { emailService } from '../../../services/email.service.js';
import { Argon2Service } from '../../auth/argon2.service.js';
import { JwtService } from '../../auth/jwt.service.js';
import { authRepository } from '../../auth/auth.repository.js';
import { config } from '../../../config/index.js';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../../utils/index.js';
import { logger } from '../../../lib/logger.js';
import {
  CreateAdminInvitationInput,
  AcceptAdminInvitationInput,
  VerifiedInvitationData,
} from './admin-invitation.types.js';

export class AdminInvitationService {
  constructor(
    private repo: AdminInvitationRepository = adminInvitationRepository
  ) {}

  public async createInvitation(
    inviterId: string,
    input: CreateAdminInvitationInput
  ) {
    const email = input.email.toLowerCase().trim();
    const role = input.role || Role.ADMIN;

    // 1. Check if user already exists
    const existingUser = await this.repo.findUserByEmail(email);
    if (existingUser) {
      throw new ConflictError('A user with this email address already exists in the system.');
    }

    // 2. Check if a pending invitation exists; if so, revoke it
    const existingInvite = await this.repo.findPendingByEmail(email);
    if (existingInvite) {
      await this.repo.updateStatus(existingInvite.id, InvitationStatus.REVOKED);
    }

    // 3. Generate secure one-time cryptographic token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    // 4. Save invitation record
    const invitation = await this.repo.createInvitation({
      email,
      role,
      token,
      expiresAt,
      invitedById: inviterId,
    });

    // 5. Lookup inviter for email personalization
    const inviter = await this.repo.findByToken(token);
    const inviterName =
      inviter?.invitedBy?.patient?.name || inviter?.invitedBy?.email || 'Platform Governance';

    // 6. Dispatch invitation email
    const inviteUrl = `${config.CLIENT_URL}/admin/accept-invite?token=${token}`;
    try {
      await emailService.sendAdminInvitationEmail(email, inviteUrl, inviterName);
      logger.info({ email, role, inviterId }, 'Admin invitation email dispatched');
    } catch (err) {
      logger.error({ err, email }, 'Failed to dispatch admin invitation email');
      // Do not throw; invitation is persisted so it can be copied or resent
    }

    return {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      createdAt: invitation.createdAt,
    };
  }

  public async listInvitations() {
    const list = await this.repo.listInvitations();
    return list.map((inv) => ({
      id: inv.id,
      email: inv.email,
      role: inv.role,
      status: inv.status,
      expiresAt: inv.expiresAt,
      acceptedAt: inv.acceptedAt,
      createdAt: inv.createdAt,
      invitedBy: {
        id: inv.invitedBy.id,
        email: inv.invitedBy.email,
        name: inv.invitedBy.patient?.name || null,
      },
    }));
  }

  public async revokeInvitation(id: string) {
    const existing = await this.repo.findByToken(id).catch(() => null);
    // Try by ID through list
    const invitations = await this.repo.listInvitations();
    const target = invitations.find((i) => i.id === id);

    if (!target) {
      throw new NotFoundError('Invitation not found.');
    }

    if (target.status !== InvitationStatus.PENDING) {
      throw new BadRequestError('Only pending invitations can be revoked.');
    }

    return this.repo.updateStatus(id, InvitationStatus.REVOKED);
  }

  public async verifyToken(token: string): Promise<VerifiedInvitationData> {
    const invitation = await this.repo.findByToken(token);
    if (!invitation) {
      throw new NotFoundError('Invitation token not found or invalid.');
    }

    if (invitation.status === InvitationStatus.ACCEPTED) {
      throw new BadRequestError('This invitation has already been accepted.');
    }

    if (invitation.status === InvitationStatus.REVOKED) {
      throw new BadRequestError('This invitation has been revoked by an administrator.');
    }

    if (invitation.expiresAt < new Date()) {
      await this.repo.updateStatus(invitation.id, InvitationStatus.EXPIRED);
      throw new BadRequestError('This invitation has expired. Please request a new invitation.');
    }

    return {
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
    };
  }

  public async acceptInvitation(input: AcceptAdminInvitationInput) {
    const verified = await this.verifyToken(input.token);
    const invitation = (await this.repo.findByToken(input.token))!;

    // Check if user already registered between invite and accept
    const existingUser = await this.repo.findUserByEmail(verified.email);
    if (existingUser) {
      throw new ConflictError('A user with this email address already exists.');
    }

    // Hash the password
    const passwordHash = await Argon2Service.hashPassword(input.password);

    // Atomically create user and mark invitation accepted
    const user = await this.repo.createUserFromInvitation({
      invitationId: invitation.id,
      email: verified.email,
      role: verified.role,
      name: input.name,
      passwordHash,
    });

    // Generate authenticated JWT tokens
    const tokens = JwtService.generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    // Persist refresh token in database
    const refreshTokenHash = JwtService.hashToken(tokens.refreshToken);
    const refreshTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await authRepository.createRefreshToken(
      user.id,
      refreshTokenHash,
      refreshTokenExpiresAt
    );

    logger.info({ userId: user.id, email: user.email, role: user.role }, 'Admin invitation accepted and user created');

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        isEmailVerified: user.isEmailVerified,
        patient: user.patient,
      },
      tokens,
    };
  }
}

export const adminInvitationService = new AdminInvitationService();
