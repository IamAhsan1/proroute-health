/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AdminAcceptInvitePage } from '../pages/AdminAcceptInvitePage';
import { api, UserProfile } from '../../../api/client';

const mockNavigate = vi.fn();
let mockSearchParams = new URLSearchParams('token=valid-token-12345');

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [mockSearchParams],
  };
});

describe('AdminAcceptInvitePage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
    mockSearchParams = new URLSearchParams('token=valid-token-12345');
  });

  it('displays error if no token is provided in the URL', async () => {
    mockSearchParams = new URLSearchParams('');

    render(
      <BrowserRouter>
        <AdminAcceptInvitePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Invalid invitation link. No activation token was provided./i)
      ).toBeDefined();
    });
  });

  it('displays error when invitation verification fails', async () => {
    vi.spyOn(api, 'verifyAdminInvitation').mockRejectedValue(
      new Error('This invitation has expired. Please request a new invitation.')
    );

    render(
      <BrowserRouter>
        <AdminAcceptInvitePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/This invitation has expired. Please request a new invitation./i)
      ).toBeDefined();
    });
  });

  it('renders activation form with verified email and role badge when token is valid', async () => {
    vi.spyOn(api, 'verifyAdminInvitation').mockResolvedValue({
      status: 200,
      data: {
        email: 'sarah.khan@curalink.health',
        role: 'ADMIN',
        expiresAt: new Date(Date.now() + 1000 * 3600).toISOString(),
      },
    } as any);

    render(
      <BrowserRouter>
        <AdminAcceptInvitePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('sarah.khan@curalink.health')).toBeDefined();
      expect(screen.getByText('ADMIN')).toBeDefined();
      expect(screen.getByLabelText(/Full Name \/ Clinical Title/i)).toBeDefined();
      expect(screen.getByLabelText(/Create Confidential Password/i)).toBeDefined();
      expect(screen.getByLabelText(/Confirm Password/i)).toBeDefined();
    });
  });

  it('submits valid activation details and navigates to /admin/dashboard', async () => {
    const mockSuccess = vi.fn();
    const mockUser: UserProfile = {
      id: 'admin-new-1',
      email: 'sarah.khan@curalink.health',
      role: 'ADMIN',
      createdAt: new Date().toISOString(),
      isEmailVerified: true,
    };

    vi.spyOn(api, 'verifyAdminInvitation').mockResolvedValue({
      status: 200,
      data: {
        email: 'sarah.khan@curalink.health',
        role: 'ADMIN',
        expiresAt: new Date(Date.now() + 1000 * 3600).toISOString(),
      },
    } as any);

    vi.spyOn(api, 'acceptAdminInvitation').mockResolvedValue({
      status: 201,
      data: {
        user: mockUser,
        accessToken: 'mock-access-token',
      },
    } as any);

    render(
      <BrowserRouter>
        <AdminAcceptInvitePage onSuccess={mockSuccess} />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('sarah.khan@curalink.health')).toBeDefined();
    });

    fireEvent.change(screen.getByLabelText(/Full Name \/ Clinical Title/i), {
      target: { value: 'Dr. Sarah Khan' },
    });
    fireEvent.change(screen.getByLabelText(/Create Confidential Password/i), {
      target: { value: 'SuperSecurePassword123!' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'SuperSecurePassword123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Activate Account & Access Dashboard/i }));

    await waitFor(() => {
      expect(api.acceptAdminInvitation).toHaveBeenCalledWith({
        token: 'valid-token-12345',
        name: 'Dr. Sarah Khan',
        password: 'SuperSecurePassword123!',
      });
      expect(mockSuccess).toHaveBeenCalledWith(mockUser);
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard', { replace: true });
    });
  });
});
