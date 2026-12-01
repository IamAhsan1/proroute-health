import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, UserProfile } from './api/client';
import { RoleGuard } from './routes/RoleGuard';
import { Loadable, lazyNamed } from './components/Loadable';
import { PlannedFeaturePage } from './components/PlannedFeaturePage';
import { AppLoadingScreen } from './components/AppLoadingScreen';
import {
  FileText,
  MessageSquare,
  Activity,
  CreditCard,
  History,
} from 'lucide-react';

// ============================================================================
// 1. Initial / Core Eager Pages (Instant First Paint & Essential Navigation)
// ============================================================================
import { PublicLayout } from './layouts/PublicLayout';
import { LandingPage } from './modules/public/pages/LandingPage';
import { LoginPage } from './modules/auth/pages/LoginPage';
import { RegisterPage } from './modules/auth/pages/RegisterPage';

// ============================================================================
// 2. Heavy Public Pages (Lazy Loaded On-Demand via Loadable HOC)
// ============================================================================
const DoctorDirectoryPage = Loadable(lazyNamed(() => import('./modules/public/pages/DoctorDirectoryPage'), 'DoctorDirectoryPage'));
const DoctorDetailPage = Loadable(lazyNamed(() => import('./modules/public/pages/DoctorDetailPage'), 'DoctorDetailPage'));
const SpecialtiesPage = Loadable(lazyNamed(() => import('./modules/public/pages/SpecialtiesPage'), 'SpecialtiesPage'));
const AboutPage = Loadable(lazyNamed(() => import('./modules/public/pages/AboutPage'), 'AboutPage'));
const ContactPage = Loadable(lazyNamed(() => import('./modules/public/pages/ContactPage'), 'ContactPage'));
const HowItWorksPage = Loadable(lazyNamed(() => import('./modules/public/pages/HowItWorksPage'), 'HowItWorksPage'));
const PrivacyPage = Loadable(lazyNamed(() => import('./modules/public/pages/PrivacyPage'), 'PrivacyPage'));
const TermsPage = Loadable(lazyNamed(() => import('./modules/public/pages/TermsPage'), 'TermsPage'));
const JoinAsDoctorPage = Loadable(lazyNamed(() => import('./modules/public/pages/JoinAsDoctorPage'), 'JoinAsDoctorPage'));
const ThemePreviewPage = Loadable(lazyNamed(() => import('./modules/public/pages/ThemePreviewPage'), 'ThemePreviewPage'));
const VerifyEmailPage = Loadable(lazyNamed(() => import('./modules/auth/pages/VerifyEmailPage'), 'VerifyEmailPage'));
const ResetPasswordPage = Loadable(lazyNamed(() => import('./modules/auth/pages/ResetPasswordPage'), 'ResetPasswordPage'));

// ============================================================================
// 3. Doctor Clinical Workspace (Role-Isolated Lazy Chunks)
// ============================================================================
const DoctorLayout = Loadable(lazyNamed(() => import('./layouts/DoctorLayout'), 'DoctorLayout'));
const DoctorDashboardPage = Loadable(lazyNamed(() => import('./modules/doctor/pages/DoctorDashboardPage'), 'DoctorDashboardPage'));
const DoctorProfilePage = Loadable(lazyNamed(() => import('./modules/doctor/pages/DoctorProfilePage'), 'DoctorProfilePage'));
const DoctorSchedulePage = Loadable(lazyNamed(() => import('./modules/doctor/pages/DoctorSchedulePage'), 'DoctorSchedulePage'));
const DoctorAppointmentsPage = Loadable(lazyNamed(() => import('./modules/doctor/pages/DoctorAppointmentsPage'), 'DoctorAppointmentsPage'));

// ============================================================================
// 4. Admin & Super Admin Governance (Restricted Lazy Chunks)
// ============================================================================
const AdminLayout = Loadable(lazyNamed(() => import('./layouts/AdminLayout'), 'AdminLayout'));
const AdminLoginPage = Loadable(lazyNamed(() => import('./modules/admin/pages/AdminLoginPage'), 'AdminLoginPage'));
const AdminAcceptInvitePage = Loadable(lazyNamed(() => import('./modules/admin/pages/AdminAcceptInvitePage'), 'AdminAcceptInvitePage'));
const AdminDashboardPage = Loadable(lazyNamed(() => import('./modules/admin/pages/AdminDashboardPage'), 'AdminDashboardPage'));
const AdminVerificationsPage = Loadable(lazyNamed(() => import('./modules/admin/pages/AdminVerificationsPage'), 'AdminVerificationsPage'));
const AdminSpecialtiesPage = Loadable(lazyNamed(() => import('./modules/admin/pages/AdminSpecialtiesPage'), 'AdminSpecialtiesPage'));
const AdminDoctorsManagementPage = Loadable(lazyNamed(() => import('./modules/admin/pages/AdminDoctorsManagementPage'), 'AdminDoctorsManagementPage'));

// ============================================================================
// 5. Patient Telehealth Portal (Dedicated Patient Lazy Chunks)
// ============================================================================
const PatientLayout = Loadable(lazyNamed(() => import('./layouts/PatientLayout'), 'PatientLayout'));
const PatientPortalPage = Loadable(lazyNamed(() => import('./modules/patient/pages/PatientPortalPage'), 'PatientPortalPage'));
const PatientProfilePage = Loadable(lazyNamed(() => import('./modules/patient/pages/PatientProfilePage'), 'PatientProfilePage'));
const PatientAppointmentsPage = Loadable(lazyNamed(() => import('./modules/patient/pages/PatientAppointmentsPage'), 'PatientAppointmentsPage'));

export const App: React.FC = () => {
  const queryClient = useQueryClient();

  // Manage user session seamlessly with TanStack Query
  const { data: currentUser, isLoading } = useQuery<UserProfile | null>({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try {
        const res = await api.getMe();
        return res.data || null;
      } catch {
        return null;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes fresh
    retry: false,
  });

  // Listen for session expiry from Axios response interceptor
  useEffect(() => {
    const handleSessionExpired = () => {
      queryClient.setQueryData(['currentUser'], null);
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, [queryClient]);

  const handleAuthSuccess = (user: UserProfile) => {
    queryClient.setQueryData(['currentUser'], user);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors on logout to ensure client resets
    } finally {
      queryClient.setQueryData(['currentUser'], null);
      queryClient.removeQueries({ queryKey: ['currentUser'] });
      queryClient.removeQueries({ queryKey: ['myDoctorProfile'] });
    }
  };

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  const user = currentUser ?? null;

  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Public & Guest Routes (Shared PublicLayout with frosted header & footer) */}
        <Route element={<PublicLayout currentUser={user} onLogout={handleLogout} />}>
          <Route
            path="/"
            element={
              user?.role === 'DOCTOR' ? (
                <Navigate to="/doctor/dashboard" replace />
              ) : user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                <Navigate to="/admin/dashboard" replace />
              ) : (
                <LandingPage currentUser={user} onLogout={handleLogout} />
              )
            }
          />
          <Route
            path="/auth"
            element={<Navigate to="/login" replace />}
          />
          <Route
            path="/login"
            element={<LoginPage currentUser={user} onSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/register"
            element={<RegisterPage currentUser={user} onSuccess={handleAuthSuccess} />}
          />
          <Route path="/doctors" element={<DoctorDirectoryPage />} />
          <Route path="/doctors/:id" element={<DoctorDetailPage />} />
          <Route path="/specialties" element={<SpecialtiesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/join-as-doctor" element={<JoinAsDoctorPage />} />
          <Route path="/for-doctors" element={<JoinAsDoctorPage />} />
          <Route path="/theme-preview" element={<ThemePreviewPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage currentUser={user} />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* 2. Doctor Clinical Workspace (Role-Protected for DOCTOR) */}
        <Route
          element={
            <RoleGuard user={user} allowedRoles={['DOCTOR']}>
              <DoctorLayout currentUser={user} onLogout={handleLogout} />
            </RoleGuard>
          }
        >
          <Route path="/doctor" element={<DoctorDashboardPage currentUser={user} />} />
          <Route path="/doctor/dashboard" element={<DoctorDashboardPage currentUser={user} />} />
          <Route path="/doctor/profile" element={<DoctorProfilePage currentUser={user} />} />
          <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
          <Route path="/doctor/appointments" element={<DoctorAppointmentsPage />} />
          <Route
            path="/doctor/documents"
            element={
              <PlannedFeaturePage
                title="Patient Records & Medical Files"
                category="Medical Records & Imaging"
                description="Securely access patient-shared lab results, clinical history, and upload signed digital prescriptions."
                plannedFeatures={[
                  'Private cloud storage for medical records',
                  'Doctor-patient confidential access controls',
                  'High-resolution PDF and medical imagery viewer',
                  'Complete access history for patient privacy compliance',
                ]}
                backPath="/doctor/dashboard"
                backLabel="Dashboard"
                icon={FileText}
                badgeVariant="doctor"
              />
            }
          />
          <Route
            path="/doctor/chat"
            element={
              <PlannedFeaturePage
                title="Live Telehealth Consultations"
                category="Realtime Communication"
                description="Real-time doctor-patient text consultation channel with active session guards and chat history."
                plannedFeatures={[
                  'Secure real-time encrypted messaging channel',
                  'Active consultation window access control',
                  'Live typing indicators and delivery receipts',
                  'Session transcript export into medical records',
                ]}
                backPath="/doctor/dashboard"
                backLabel="Dashboard"
                icon={MessageSquare}
                badgeVariant="doctor"
              />
            }
          />
        </Route>

        {/* Dedicated Administrative Login Gateway & Invitation Setup */}
        <Route
          path="/admin/login"
          element={<AdminLoginPage currentUser={user} onSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/admin/accept-invite"
          element={<AdminAcceptInvitePage onSuccess={handleAuthSuccess} />}
        />

        {/* 3. Administrative Operations Portal (Role-Protected for ADMIN & SUPER_ADMIN) */}
        <Route
          element={
            <RoleGuard user={user} allowedRoles={['ADMIN', 'SUPER_ADMIN']} redirectTo="/admin/login">
              <AdminLayout currentUser={user} onLogout={handleLogout} />
            </RoleGuard>
          }
        >
          <Route
            path="/admin"
            element={<AdminDashboardPage currentUser={user} />}
          />
          <Route
            path="/admin/dashboard"
            element={<AdminDashboardPage currentUser={user} />}
          />
          <Route
            path="/admin/verifications"
            element={<AdminVerificationsPage currentUser={user} />}
          />
          <Route
            path="/admin/doctors"
            element={<AdminDoctorsManagementPage currentUser={user} />}
          />
          <Route
            path="/admin/specialties"
            element={<AdminSpecialtiesPage currentUser={user} />}
          />
          <Route
            path="/admin/bookings"
            element={
              <PlannedFeaturePage
                title="Platform Booking Oversight"
                category="Administrative Governance"
                description="Comprehensive visibility across all platform bookings, slot states, cancellation rates, and dispute arbitrations."
                plannedFeatures={[
                  'Cross-platform booking search with doctor/patient filters',
                  'Conflict arbitration and administrative slot override',
                  'Cancellation trend analytics and platform load metrics',
                  'Automated refund triggers on disputed cancellations',
                ]}
                backPath="/admin/dashboard"
                backLabel="Dashboard"
                icon={Activity}
                badgeVariant="admin"
              />
            }
          />
          <Route
            path="/admin/payments"
            element={
              <RoleGuard user={user} allowedRoles={['SUPER_ADMIN']}>
                <PlannedFeaturePage
                  title="Financials & Payout Ledger"
                  category="Super Admin Governance"
                  description="Payment processing, commission splitting, doctor escrow payouts, and financial transaction history."
                  plannedFeatures={[
                    'Escrow settlement and doctor payout disbursements',
                    'Platform fee deductions and commission reporting',
                    'Instant refund issuance for cancelled appointments',
                    'Exportable tax-compliant reconciliation ledger',
                  ]}
                  backPath="/admin/dashboard"
                  backLabel="Dashboard"
                  icon={CreditCard}
                  badgeVariant="admin"
                />
              </RoleGuard>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <RoleGuard user={user} allowedRoles={['SUPER_ADMIN']}>
                <PlannedFeaturePage
                  title="Compliance & Activity Audit Logs"
                  category="Super Admin Governance"
                  description="Official logs of doctor verifications, patient record access, and administrative actions for healthcare compliance."
                  plannedFeatures={[
                    'Protected and permanent audit records',
                    'Doctor verifications and administrative change logs',
                    'Secure timestamps and session access history',
                    'Automated security monitoring and compliance reports',
                  ]}
                  backPath="/admin/dashboard"
                  backLabel="Dashboard"
                  icon={History}
                  badgeVariant="admin"
                />
              </RoleGuard>
            }
          />
        </Route>

        {/* 4. Patient Telehealth Portal (Role-Protected for PATIENT) */}
        <Route
          element={
            <RoleGuard user={user} allowedRoles={['PATIENT']}>
              <PatientLayout currentUser={user} onLogout={handleLogout} />
            </RoleGuard>
          }
        >
          <Route path="/portal/dashboard" element={<PatientPortalPage currentUser={user} />} />
          <Route path="/portal/profile" element={<PatientProfilePage currentUser={user} />} />
          <Route path="/portal/appointments" element={<PatientAppointmentsPage />} />
          <Route path="/patient/appointments" element={<Navigate to="/portal/appointments" replace />} />
          <Route
            path="/portal/records"
            element={
              <PlannedFeaturePage
                title="Medical Records & Documents"
                category="Private Health Information"
                description="Upload and organize your lab reports, prescriptions, and test results with secure temporary doctor access."
                plannedFeatures={[
                  'Secure medical file uploads (PDF, scans, test reports)',
                  'Share records with your doctor for scheduled visits',
                  'Revoke document access anytime with 1 click',
                  'Download your complete medical history archive',
                ]}
                backPath="/portal/dashboard"
                backLabel="Dashboard"
                icon={FileText}
                badgeVariant="patient"
              />
            }
          />
          <Route
            path="/portal/messages"
            element={
              <PlannedFeaturePage
                title="Doctor Messages"
                category="Direct Care Channel"
                description="Communicate directly with your confirmed doctors regarding prescriptions, symptoms, and follow-ups."
                plannedFeatures={[
                  'Direct private chat with your confirmed doctor',
                  'Share medical notes, attachments, and prescription questions',
                  'Follow-up message history and clinical recommendations',
                  'Consultation summary saved to your health history',
                ]}
                backPath="/portal/dashboard"
                backLabel="Dashboard"
                icon={MessageSquare}
                badgeVariant="patient"
              />
            }
          />
          <Route
            path="/portal/billing"
            element={
              <PlannedFeaturePage
                title="Invoices & Consultation Receipts"
                category="Patient Payments"
                description="Secure payment history, digital receipt downloads, and insurance reimbursement invoices."
                plannedFeatures={[
                  'Transparent consultation fee breakdown',
                  'Instant digital invoices with practitioner details',
                  'Saved payment methods with bank-level security',
                  'One-click dispute or cancellation refund requests',
                ]}
                backPath="/portal/dashboard"
                backLabel="Dashboard"
                icon={CreditCard}
                badgeVariant="patient"
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
