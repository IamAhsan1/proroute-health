import { Role, UserStatus } from '@prisma/client';
import { AdminStaffRepository, adminStaffRepository, AdminStaffUser } from './admin-staff.repository.js';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../../utils/apiErrors.js';

export class AdminStaffService {
  constructor(private repo: AdminStaffRepository = adminStaffRepository) {}

  public async getStaffList(): Promise<AdminStaffUser[]> {
    return this.repo.findStaffAdmins();
  }

  public async updateAdminStatus(
    callerUserId: string,
    targetUserId: string,
    status: UserStatus
  ): Promise<AdminStaffUser> {
    if (callerUserId === targetUserId) {
      throw new BadRequestError('Super Admin cannot suspend or alter their own operational status.');
    }

    const targetUser = await this.repo.findById(targetUserId);
    if (!targetUser) {
      throw new NotFoundError('Administrator account not found.');
    }

    if (targetUser.role === Role.SUPER_ADMIN) {
      throw new ForbiddenError('Super Admin accounts cannot be suspended.');
    }

    if (targetUser.role !== Role.ADMIN) {
      throw new BadRequestError('Target account is not an administrator.');
    }

    await this.repo.updateStatus(targetUserId, status);

    const staffList = await this.repo.findStaffAdmins();
    const updated = staffList.find((u) => u.id === targetUserId);
    return updated!;
  }

  public async removeAdmin(
    callerUserId: string,
    targetUserId: string
  ): Promise<{ message: string }> {
    if (callerUserId === targetUserId) {
      throw new BadRequestError('Super Admin cannot delete or revoke their own account.');
    }

    const targetUser = await this.repo.findById(targetUserId);
    if (!targetUser) {
      throw new NotFoundError('Administrator account not found.');
    }

    if (targetUser.role === Role.SUPER_ADMIN) {
      throw new ForbiddenError('Super Admin accounts cannot be deleted.');
    }

    if (targetUser.role !== Role.ADMIN) {
      throw new BadRequestError('Target account is not an administrator.');
    }

    await this.repo.deleteAdmin(targetUserId);

    return { message: 'Administrator account has been removed successfully.' };
  }
}

export const adminStaffService = new AdminStaffService();
