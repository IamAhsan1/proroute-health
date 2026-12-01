import { z } from 'zod';
import { passwordSchema } from '../../auth/auth.schema.js';

export const createInvitationSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  role: z.enum(['ADMIN', 'SUPER_ADMIN']).default('ADMIN'),
});

export const acceptInvitationSchema = z.object({
  token: z.string().min(16, 'Invalid invitation token').trim(),
  name: z.string().min(2, 'Name must be at least 2 characters long').trim(),
  password: passwordSchema,
});
