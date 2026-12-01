import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Activity,
  CheckCircle2,
  Mail,
} from 'lucide-react';
import { api, UserProfile, VerifiedInvitationData } from '../../../api/client';

export interface AdminAcceptInvitePageProps {
  onSuccess?: (user: UserProfile) => void;
}

export const AdminAcceptInvitePage: React.FC<AdminAcceptInvitePageProps> = ({
  onSuccess,
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';

  const [isLoading, setIsLoading] = useState(true);
  const [verificationData, setVerificationData] = useState<VerifiedInvitationData | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setVerificationError('Invalid invitation link. No activation token was provided.');
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    api.verifyAdminInvitation(token)
      .then((res) => {
        if (isMounted) {
          setVerificationData(res.data || null);
          setIsLoading(false);
        }
      })
      .catch((err: any) => {
        if (isMounted) {
          setVerificationError(
            err?.message || 'This administrative invitation is invalid, revoked, or has expired.'
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setSubmitError('Please enter your full legal or professional name.');
      return;
    }

    if (password.length < 8) {
      setSubmitError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setSubmitError('Passwords do not match. Please verify your entries.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await api.acceptAdminInvitation({
        token,
        name: name.trim(),
        password,
      });

      if (res.data?.user) {
        if (onSuccess) {
          onSuccess(res.data.user);
        }
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (err: any) {
      setSubmitError(
        err?.message || 'Failed to activate administrative account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-10 px-4 bg-background">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3 shadow-md">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold tracking-wider uppercase bg-primary/10 text-primary border border-primary/20 mb-2">
            Operations Onboarding
          </span>

          <h1 className="text-2xl font-headline font-bold text-on-surface tracking-tight">
            Activate Administrative Account
          </h1>
          <p className="text-xs text-on-surface-variant max-w-sm mt-1">
            Complete your administrative profile and configure your confidential security credentials.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-8 shadow-xl text-center flex flex-col items-center gap-3">
            <Activity className="w-6 h-6 text-primary animate-spin" />
            <p className="text-xs text-on-surface-variant font-mono">
              Verifying cryptographic activation token...
            </p>
          </div>
        )}

        {/* Error / Invalid Token State */}
        {!isLoading && verificationError && (
          <div className="bg-surface-container border border-error/30 rounded-2xl p-6 sm:p-8 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-error/10 border border-error/20 flex items-center justify-center mx-auto mb-4 text-error">
              <AlertCircle className="w-6 h-6" />
            </div>

            <h3 className="text-base font-semibold text-on-surface mb-2">
              Invitation Expired or Invalid
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mb-6">
              {verificationError}
            </p>

            <Link
              to="/admin/login"
              className="w-full py-2.5 px-4 rounded-xl bg-surface-container-highest hover:bg-surface-container-highest/80 text-on-surface text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all"
            >
              Go to Admin Login
            </Link>
          </div>
        )}

        {/* Valid Invitation Form */}
        {!isLoading && verificationData && (
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
            {/* Account Scope Badge */}
            <div className="p-3 rounded-xl bg-surface-container-highest/60 border border-outline-variant/20 mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <Mail className="w-4 h-4 text-outline" />
                <span className="font-mono text-on-surface font-medium truncate max-w-[200px]">
                  {verificationData.email}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-primary/10 text-primary border border-primary/20">
                {verificationData.role}
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-error/10 border border-error/30 text-error flex items-start gap-2.5 text-xs animate-shake"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-relaxed">{submitError}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-name"
                  className="text-xs font-medium text-on-surface"
                >
                  Full Name / Clinical Title
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Sarah Khan"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all placeholder:text-outline/60 outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="setup-password"
                  className="text-xs font-medium text-on-surface"
                >
                  Create Confidential Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 chars (upper, lower, number, symbol)"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all placeholder:text-outline/60 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-password"
                  className="text-xs font-medium text-on-surface"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all placeholder:text-outline/60 outline-none"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    <span>Activating Account...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Activate Account &amp; Access Dashboard</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-outline-variant/20 text-center">
              <p className="text-[11px] text-outline">
                By activating this account, you agree to comply with CuraLink administrative data protection and patient confidentiality protocols.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
