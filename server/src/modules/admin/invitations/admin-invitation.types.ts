import { Role, InvitationStatus } from '@prisma/client';

export interface CreateAdminInvitationInput {
  email: string;
  role?: Role;
}

export interface AcceptAdminInvitationInput {
  token: string;
  password: string;
  name: string;
}

export interface AdminInvitationSummary {
  id: string;
  email: string;
  role: Role;
  status: InvitationStatus;
  expiresAt: Date;
  acceptedAt: Date | null;
  createdAt: Date;
  invitedBy: {
    id: string;
    email: string;
    name?: string | null;
  };
}

export interface VerifiedInvitationData {
  email: string;
  role: Role;
  expiresAt: Date;
}
