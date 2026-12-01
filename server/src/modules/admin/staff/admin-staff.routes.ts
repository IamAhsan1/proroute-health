import { Router } from 'express';
import { adminStaffController } from './admin-staff.controller.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';

const router = Router();

// All admin staff management routes require SUPER_ADMIN
router.use(authenticate, requireRole('SUPER_ADMIN'));

router.get('/', adminStaffController.list);
router.patch('/:id/status', adminStaffController.updateStatus);
router.delete('/:id', adminStaffController.remove);

export default router;
