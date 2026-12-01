import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Activity,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { api, UserProfile } from '../../../api/client';

export interface AdminLoginPageProps {
  currentUser?: UserProfile | null;
  onSuccess?: (user: UserProfile) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  currentUser,
  onSuccess,
}) => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already logged in as admin, provide quick jump
  const isAdmin =
    currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your administrative email and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await api.adminLogin({ email: email.trim(), password });
      if (res.data?.user) {
        if (onSuccess) {
          onSuccess(res.data.user);
        }
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (err: any) {
      const message =
        err?.message ||
        'Authentication failed. Please check your administrative credentials.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-10 px-4 bg-background">
      <div className="w-full max-w-md">
        {/* Gateway Security Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3 shadow-md">
            <ShieldAlert className="w-6 h-6 text-primary" />
          </div>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold tracking-wider uppercase bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Administrative Security Gateway
            </span>
          </div>

          <h1 className="text-2xl font-headline font-bold text-on-surface tracking-tight">
            CuraLink Operations Portal
          </h1>
          <p className="text-xs text-on-surface-variant max-w-sm mt-1">
            Restricted authentication point for verified system administrators and clinical compliance officers.
          </p>
        </div>

        {/* Existing Session Notice if logged in */}
        {isAdmin ? (
          <div className="bg-surface-container border border-primary/20 rounded-2xl p-6 shadow-xl text-center mb-6">
            <CheckCircle2 className="w-8 h-8 text-primary mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-on-surface">
              Already Authenticated as {currentUser?.role}
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 mb-4">
              Signed in as <span className="font-mono text-primary font-medium">{currentUser?.email}</span>
            </p>
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              Continue to Admin Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* Authentication Card */
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
            {/* Audit & Regulatory Compliance Warning */}
            <div className="p-3.5 rounded-xl bg-surface-container-highest/60 border border-outline-variant/20 mb-6 flex gap-3 items-start">
              <Lock className="w-4 h-4 text-outline shrink-0 mt-0.5" />
              <p className="text-[11px] text-outline leading-relaxed">
                <span className="font-semibold text-on-surface">Audit Notice:</span> All access attempts are cryptographically timestamped and recorded under HIPAA § 164.312 security safeguards.
              </p>
            </div>

            {/* Error Notification */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-error/10 border border-error/30 text-error flex items-start gap-2.5 text-xs animate-shake"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-email"
                  className="text-xs font-medium text-on-surface flex items-center justify-between"
                >
                  <span>Administrative Email</span>
                  <span className="text-[10px] text-outline font-mono">STAFF ONLY</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@curalink.health"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all placeholder:text-outline/60 outline-none"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="text-xs font-medium text-on-surface"
                  >
                    Password
                  </label>
                  <Link
                    to="/reset-password"
                    className="text-[11px] text-primary hover:underline font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all placeholder:text-outline/60 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-1 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Authenticate Administrative Session</span>
                  </>
                )}
              </button>
            </form>

            {/* Strict Notice regarding self-registration */}
            <div className="mt-6 pt-5 border-t border-outline-variant/20 text-center">
              <p className="text-[11px] text-outline leading-relaxed">
                Administrative credentials cannot be self-registered. If you require operational access, please contact the Lead Systems Administrator.
              </p>
            </div>
          </div>
        )}

        {/* Return to Public Portal */}
        <div className="text-center mt-6">
          <Link
            to="/login"
            className="text-xs text-outline hover:text-primary transition-colors inline-flex items-center gap-1.5 font-medium"
          >
            <span>← Return to Public Patient & Doctor Portal</span>
          </Link>
        </div>
      </div>
    </main>
  );
};
