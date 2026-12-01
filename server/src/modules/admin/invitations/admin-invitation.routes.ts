import { Router } from 'express';
import { adminInvitationController } from './admin-invitation.controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';
import { authRateLimiter } from '../../../middleware/rateLimit.middleware.js';

const router = Router();

// 1. Super Admin Management Endpoints
router.post(
  '/',
  authenticate,
  requireRole('SUPER_ADMIN'),
  adminInvitationController.create
);

router.get(
  '/',
  authenticate,
  requireRole('SUPER_ADMIN'),
  adminInvitationController.list
);

router.delete(
  '/:id',
  authenticate,
  requireRole('SUPER_ADMIN'),
  adminInvitationController.revoke
);

// 2. Public Recipient Verification & Acceptance Endpoints
router.get(
  '/verify/:token',
  adminInvitationController.verifyToken
);

router.post(
  '/accept',
  authRateLimiter,
  adminInvitationController.accept
);

export default router;
