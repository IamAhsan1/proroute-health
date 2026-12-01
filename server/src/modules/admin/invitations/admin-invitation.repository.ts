import { prisma } from '../../../lib/prisma.js';
import { Role, InvitationStatus, AdminInvitation, User } from '@prisma/client';

export class AdminInvitationRepository {
  public async createInvitation(data: {
    email: string;
    role: Role;
    token: string;
    expiresAt: Date;
    invitedById: string;
  }): Promise<AdminInvitation> {
    return prisma.adminInvitation.create({
      data: {
        email: data.email,
        role: data.role,
        token: data.token,
        expiresAt: data.expiresAt,
        invitedById: data.invitedById,
        status: InvitationStatus.PENDING,
      },
    });
  }

  public async findByToken(token: string) {
    return prisma.adminInvitation.findUnique({
      where: { token },
      include: {
        invitedBy: {
          select: {
            id: true,
            email: true,
            patient: { select: { name: true } },
          },
        },
      },
    });
  }

  public async findPendingByEmail(email: string): Promise<AdminInvitation | null> {
    return prisma.adminInvitation.findFirst({
      where: {
        email,
        status: InvitationStatus.PENDING,
      },
    });
  }

  public async listInvitations() {
    return prisma.adminInvitation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        invitedBy: {
          select: {
            id: true,
            email: true,
            patient: { select: { name: true } },
          },
        },
      },
    });
  }

  public async updateStatus(
    id: string,
    status: InvitationStatus,
    acceptedAt?: Date
  ): Promise<AdminInvitation> {
    return prisma.adminInvitation.update({
      where: { id },
      data: {
        status,
        ...(acceptedAt ? { acceptedAt } : {}),
      },
    });
  }

  public async findUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  public async createUserFromInvitation(params: {
    invitationId: string;
    email: string;
    role: Role;
    name: string;
    passwordHash: string;
  }) {
    return prisma.$transaction(async (tx) => {
      // 1. Create User
      const user = await tx.user.create({
        data: {
          email: params.email,
          passwordHash: params.passwordHash,
          role: params.role,
          status: 'ACTIVE',
          isEmailVerified: true, // Verified by receiving & using invite token
          patient: {
            create: {
              name: params.name,
            },
          },
        },
        include: {
          patient: true,
        },
      });

      // 2. Mark invitation ACCEPTED
      await tx.adminInvitation.update({
        where: { id: params.invitationId },
        data: {
          status: InvitationStatus.ACCEPTED,
          acceptedAt: new Date(),
        },
      });

      return user;
    });
  }
}

export const adminInvitationRepository = new AdminInvitationRepository();
