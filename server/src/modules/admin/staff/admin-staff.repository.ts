import { Role, UserStatus, User } from '@prisma/client';
import { prisma } from '../../../lib/prisma.js';

export interface AdminStaffUser {
  id: string;
  email: string;
  role: Role;
  status: UserStatus;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  patient?: {
    name: string;
    phone: string | null;
  } | null;
}

export class AdminStaffRepository {
  public async findStaffAdmins(): Promise<AdminStaffUser[]> {
    return prisma.user.findMany({
      where: {
        role: {
          in: [Role.ADMIN, Role.SUPER_ADMIN],
        },
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
        patient: {
          select: {
            name: true,
            phone: true,
          },
        },
      },
      orderBy: [
        { role: 'asc' },
        { createdAt: 'desc' },
      ],
    });
  }

  public async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  public async updateStatus(id: string, status: UserStatus): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { status },
    });
  }

  public async deleteAdmin(id: string): Promise<User> {
    return prisma.user.delete({
      where: { id },
    });
  }
}

export const adminStaffRepository = new AdminStaffRepository();
