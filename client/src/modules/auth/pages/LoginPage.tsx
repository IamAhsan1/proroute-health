import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle, KeyRound, Loader2, Stethoscope, ArrowRight } from 'lucide-react';
import { api, UserProfile } from '../../../api/client';
import { loginFormSchema, LoginFormData, forgotPasswordFormSchema, ForgotPasswordFormData } from '../../../schemas/auth.schema';
import { GoogleAuthButton } from '../components/GoogleAuthButton';

interface LoginPageProps {
  currentUser?: UserProfile | null;
  onSuccess: (user: UserProfile) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ currentUser, onSuccess }) => {
  const navigate = useNavigate();

  const redirectToDashboard = (user: UserProfile) => {
    if (user.role === 'DOCTOR') {
      navigate('/doctor/dashboard', { replace: true });
    } else if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      navigate('/doctors', { replace: true });
    }
  };

  // If already logged in
  if (currentUser) {
    redirectToDashboard(currentUser);
  }

  const [showPassword, setShowPassword] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);

  // Forgot Password Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const {
    register: registerForgot,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors, isSubmitting: isForgotSubmitting },
    reset: resetForgot,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const onLogin = async (data: LoginFormData) => {
    setGlobalError(null);
    setGlobalSuccess(null);
    setUnverifiedEmail(null);

    try {
      const res = await api.login(data);
      if (res.data?.user) {
        const authedUser = res.data.user;

        if (!authedUser.isEmailVerified) {
          await api.logout().catch(() => {});
          setUnverifiedEmail(authedUser.email);
          setGlobalError(
            `Your email (${authedUser.email}) is not verified yet. Please verify your email before signing in.`
          );
          return;
        }

        setGlobalSuccess('Authentication successful! Directing to workspace...');
        setTimeout(() => {
          onSuccess(authedUser);
          redirectToDashboard(authedUser);
        }, 400);
      }
    } catch (err: unknown) {
      setGlobalError(err instanceof Error ? err.message : 'Invalid email or password.');
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedEmail) return;
    setResendingEmail(true);
    try {
      await api.resendVerification({ email: unverifiedEmail });
      setGlobalSuccess(`Verification email sent to ${unverifiedEmail}. Check your inbox.`);
    } catch (err: unknown) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to resend verification email.');
    } finally {
      setResendingEmail(false);
    }
  };

  const onForgotPassword = async (data: ForgotPasswordFormData) => {
    setForgotError(null);
    try {
      await api.forgotPassword(data);
      setForgotSent(true);
      resetForgot();
    } catch (err: unknown) {
      setForgotError(err instanceof Error ? err.message : 'Failed to send recovery email.');
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md bg-surface-container/80 border border-surface-container-highest rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto shadow-inner">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-headline font-bold text-on-surface">Welcome Back</h1>
          <p className="text-xs text-on-surface-variant">
            Sign in to access your appointments and clinical records
          </p>
        </div>

        {/* Global Feedback */}
        {globalError && (
          <div className="p-3.5 rounded-xl bg-error/10 border border-error/30 text-error text-xs flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{globalError}</span>
            </div>
            {unverifiedEmail && (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendingEmail}
                className="self-start text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                {resendingEmail ? 'Sending Email...' : 'Resend Verification Email'}
              </button>
            )}
          </div>
        )}

        {globalSuccess && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{globalSuccess}</span>
          </div>
        )}

        {/* Sign In Form */}
        <form onSubmit={handleSubmit(onLogin)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="login-email">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                {...register('email')}
                placeholder="name@example.com"
                className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-4 py-2.5 rounded-xl border transition-all ${
                  errors.email ? 'border-error focus:ring-1 focus:ring-error' : 'border-surface-container-highest focus:ring-2 focus:ring-primary/40'
                } focus:outline-none`}
              />
            </div>
            {errors.email && (
              <span className="text-[11px] text-error flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-on-surface-variant" htmlFor="login-password">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsForgotOpen(true);
                  setForgotError(null);
                  setForgotSent(false);
                }}
                className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••••••"
                className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-10 py-2.5 rounded-xl border transition-all ${
                  errors.password ? 'border-error focus:ring-1 focus:ring-error' : 'border-surface-container-highest focus:ring-2 focus:ring-primary/40'
                } focus:outline-none`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-outline hover:text-on-surface transition-colors p-1 flex items-center justify-center cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <span className="text-[11px] text-error flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-bold shadow-md shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="w-full h-px bg-surface-container-highest" />
          <span className="absolute px-3 bg-surface-container text-[11px] font-semibold text-outline uppercase tracking-wider">
            or continue with
          </span>
        </div>

        {/* Google OAuth */}
        <GoogleAuthButton
          onSuccess={(authedUser) => {
            onSuccess(authedUser);
            redirectToDashboard(authedUser);
          }}
          onError={(err) => setGlobalError(err)}
        />

        {/* Alternate Navigation */}
        <div className="pt-3 border-t border-surface-container-highest/60 text-center">
          <p className="text-xs text-on-surface-variant">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-surface rounded-2xl p-6 border border-surface-container-highest shadow-2xl relative space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-primary" />
              <h3 className="text-base font-bold text-on-surface">Reset Password</h3>
            </div>

            {forgotError && (
              <div className="p-3 rounded-xl bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSent ? (
              <div className="text-center py-3 space-y-3">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-xs text-on-surface-variant">
                  A password reset link has been dispatched to your email if an account exists.
                </p>
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit(onForgotPassword)} className="space-y-4">
                <p className="text-xs text-on-surface-variant">
                  Enter your registered email address and we'll send you a password recovery link.
                </p>
                <div>
                  <input
                    type="email"
                    {...registerForgot('email')}
                    placeholder="name@example.com"
                    className="w-full bg-surface-container-lowest text-on-surface text-sm px-3.5 py-2.5 rounded-xl border border-surface-container-highest focus:outline-none focus:ring-2 focus:ring-primary/40"
                    required
                  />
                  {forgotErrors.email && (
                    <span className="text-[11px] text-error mt-1 block">{forgotErrors.email.message}</span>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsForgotOpen(false)}
                    className="px-3.5 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isForgotSubmitting}
                    className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-sm"
                  >
                    {isForgotSubmitting ? 'Sending...' : 'Send Link'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
