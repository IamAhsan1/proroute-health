/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { api, UserProfile } from '../../../api/client';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('AdminLoginPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
  });

  it('renders Administrative Gateway security header, HIPAA notice, and form', () => {
    render(
      <BrowserRouter>
        <AdminLoginPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Administrative Security Gateway/i)).toBeDefined();
    expect(screen.getByText(/CuraLink Operations Portal/i)).toBeDefined();
    expect(screen.getByText(/Audit Notice:/i)).toBeDefined();
    expect(screen.getByLabelText(/Administrative Email/i)).toBeDefined();
    expect(screen.getByLabelText(/^Password$/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /Authenticate Administrative Session/i })).toBeDefined();
    expect(screen.getByText(/Administrative credentials cannot be self-registered/i)).toBeDefined();
  });

  it('submits valid admin credentials and navigates to /admin/dashboard', async () => {
    const mockSuccess = vi.fn();
    const mockAdminUser: UserProfile = {
      id: 'admin-1',
      email: 'admin@curalink.health',
      role: 'ADMIN',
      createdAt: new Date().toISOString(),
    };

    vi.spyOn(api, 'adminLogin').mockResolvedValue({
      status: 200,
      data: {
        user: mockAdminUser,
        accessToken: 'mock-access-token',
      },
    } as any);

    render(
      <BrowserRouter>
        <AdminLoginPage onSuccess={mockSuccess} />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByLabelText(/Administrative Email/i), {
      target: { value: 'admin@curalink.health' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'AdminPassword123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Authenticate Administrative Session/i }));

    await waitFor(() => {
      expect(api.adminLogin).toHaveBeenCalledWith({
        email: 'admin@curalink.health',
        password: 'AdminPassword123!',
      });
      expect(mockSuccess).toHaveBeenCalledWith(mockAdminUser);
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard', { replace: true });
    });
  });

  it('renders error message when non-admin / invalid credentials are provided', async () => {
    vi.spyOn(api, 'adminLogin').mockRejectedValue(
      new Error('Access denied. This portal is strictly restricted to administrative accounts.')
    );

    render(
      <BrowserRouter>
        <AdminLoginPage />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByLabelText(/Administrative Email/i), {
      target: { value: 'patient@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'PatientPassword123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Authenticate Administrative Session/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Access denied. This portal is strictly restricted to administrative accounts./i)
      ).toBeDefined();
    });
  });

  it('displays "Already Authenticated" notice when current user is an admin', () => {
    const adminUser: UserProfile = {
      id: 'admin-1',
      email: 'admin@curalink.health',
      role: 'SUPER_ADMIN',
      createdAt: new Date().toISOString(),
    };

    render(
      <BrowserRouter>
        <AdminLoginPage currentUser={adminUser} />
      </BrowserRouter>
    );

    expect(screen.getByText(/Already Authenticated as SUPER_ADMIN/i)).toBeDefined();
    expect(screen.getByText(/Continue to Admin Dashboard/i)).toBeDefined();
  });
});
