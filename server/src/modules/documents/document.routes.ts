import { Router } from 'express';
import { documentController } from './document.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// Presigned Upload generation
router.post('/presign-upload', authenticate, documentController.presignUpload);

// Confirm S3 upload & persist DB record
router.post('/confirm', authenticate, documentController.confirmUpload);

// Get Presigned Read/Download URL for a specific document
router.get('/:id/download-url', authenticate, documentController.getDownloadUrl);

// List documents associated with an appointment
router.get('/appointment/:appointmentId', authenticate, documentController.getAppointmentDocuments);

// Delete user profile picture
router.delete('/avatar', authenticate, documentController.deleteUserAvatar);

// Soft delete / archive document & purge S3 object
router.delete('/:id', authenticate, documentController.archiveDocument);

// Get Presigned View URL for doctor's PMDC credential PDF (Admin or doctor themselves)
router.get('/credential/:professionalId', authenticate, documentController.getDoctorCredentialUrl);

// Public / client fetch for user avatar
router.get('/avatar/:userId', documentController.getUserAvatarUrl);

export default router;
