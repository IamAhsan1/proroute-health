import { Request, Response } from 'express';
import {
  adminInvitationService,
  AdminInvitationService,
} from './admin-invitation.service.js';
import {
  createInvitationSchema,
  acceptInvitationSchema,
} from './admin-invitation.schema.js';
import { setAuthCookies } from '../../auth/auth.controller.js';
import { asyncHandler, ApiResponse, UnauthorizedError } from '../../../utils/index.js';
import { AuthenticatedRequest } from '../../auth/auth.types.js';

export class AdminInvitationController {
  constructor(
    private service: AdminInvitationService = adminInvitationService
  ) {}

  public create = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const authReq = req as AuthenticatedRequest;
      if (!authReq.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const validatedInput = createInvitationSchema.parse(req.body);

      const result = await this.service.createInvitation(
        authReq.user.id,
        validatedInput
      );

      ApiResponse.created(res, result, 'Administrative invitation sent successfully');
    }
  );

  public list = asyncHandler(
    async (_req: Request, res: Response): Promise<void> => {
      const result = await this.service.listInvitations();
      ApiResponse.success(res, result, 'Invitations retrieved successfully');
    }
  );

  public revoke = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params;
      await this.service.revokeInvitation(id);
      ApiResponse.success(res, null, 'Invitation revoked successfully');
    }
  );

  public verifyToken = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { token } = req.params;
      const result = await this.service.verifyToken(token);
      ApiResponse.success(res, result, 'Invitation token is valid');
    }
  );

  public accept = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const validatedInput = acceptInvitationSchema.parse(req.body);
      const result = await this.service.acceptInvitation(validatedInput);

      setAuthCookies(res, result.tokens);

      ApiResponse.created(
        res,
        {
          user: result.user,
          accessToken: result.tokens.accessToken,
        },
        'Administrative account activated successfully'
      );
    }
  );
}

export const adminInvitationController = new AdminInvitationController();
