import { Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../../auth/auth.types.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { adminStaffService, AdminStaffService } from './admin-staff.service.js';
import { UserStatus } from '@prisma/client';

const statusUpdateSchema = z.object({
  status: z.nativeEnum(UserStatus, {
    errorMap: () => ({ message: 'Status must be ACTIVE or SUSPENDED' }),
  }),
});

const adminParamSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
});

export class AdminStaffController {
  constructor(private service: AdminStaffService = adminStaffService) {}

  public list = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    const staff = await this.service.getStaffList();
    res.status(200).json({
      success: true,
      data: staff,
    });
  });

  public updateStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = adminParamSchema.parse(req.params);
    const { status } = statusUpdateSchema.parse(req.body);

    const updated = await this.service.updateAdminStatus(req.user!.id, id, status);
    res.status(200).json({
      success: true,
      data: updated,
      message: `Admin account has been ${status.toLowerCase()} successfully.`,
    });
  });

  public remove = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = adminParamSchema.parse(req.params);

    const result = await this.service.removeAdmin(req.user!.id, id);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  });
}

export const adminStaffController = new AdminStaffController();
