import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, UserProfile } from '../api/client';
import {
  Stethoscope,
  HeartPulse,
  ShieldCheck,
  Lock,
  Activity,
  FileCheck,
  Mail,
  User,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  X,
  KeyRound,
} from 'lucide-react';
import {
  loginFormSchema,
  LoginFormData,
  registerFormSchema,
  RegisterFormData,
  forgotPasswordFormSchema,
  ForgotPasswordFormData,
  resetPasswordFormSchema,
  ResetPasswordFormData,
} from '../schemas/auth.schema';
import { CuraLinkLogo } from './CuraLinkLogo';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          prompt: (
            callback?: (notification: {
              isNotDisplayed: () => boolean;
              isSkippedMoment: () => boolean;
            }) => void
          ) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: string;
              theme?: string;
              size?: string;
              text?: string;
              shape?: string;
              logo_alignment?: string;
              width?: number | string;
              locale?: string;
            }
          ) => void;
        };
      };
    };
  }
}

interface AuthEnclaveProps {
  onSuccess: (user: UserProfile) => void;
  currentUser?: UserProfile | null;
  initialMode?: 'signin' | 'signup';
}

export const AuthEnclave: React.FC<AuthEnclaveProps> = ({
  onSuccess,
  currentUser,
  initialMode,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const redirectToDashboard = (user: UserProfile) => {
    if (user.role === 'DOCTOR') {
      navigate('/doctor/dashboard', { replace: true });
    } else if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      navigate('/doctors', { replace: true });
    }
  };

  // Redirect if user is already authenticated
  useEffect(() => {
    if (currentUser) {
      redirectToDashboard(currentUser);
    }
  }, [currentUser]);

  // Synchronize role and mode from query parameters or pathname
  const searchParams = new URLSearchParams(location.search);
  const paramRole = searchParams.get('role');
  const paramMode = searchParams.get('mode');

  // For signup, only pre-select role if explicitly provided in URL (e.g. ?role=doctor)
  const [role, setRole] = useState<'patient' | 'doctor' | null>(() => {
    if (paramRole === 'doctor') return 'doctor';
    if (paramRole === 'patient') return 'patient';
    return null; // explicit selection required
  });

  const [mode, setMode] = useState<'signin' | 'signup'>(() => {
    if (initialMode) return initialMode;
    if (location.pathname === '/register' || paramMode === 'signup') return 'signup';
    return 'signin';
  });

  // Keep mode in sync if user navigates via browser back/forward
  useEffect(() => {
    if (location.pathname === '/register') {
      setMode('signup');
    } else if (location.pathname === '/login') {
      setMode('signin');
    }
  }, [location.pathname]);

  const switchMode = (newMode: 'signin' | 'signup') => {
    setMode(newMode);
    setGlobalError(null);
    setSignupSent(false);
    if (newMode === 'signin') {
      resetLoginForm();
      navigate('/login', { replace: true });
    } else {
      resetSignupForm();
      navigate('/register', { replace: true });
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [showResetNewPassword, setShowResetNewPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);

  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [googleIframeRendered, setGoogleIframeRendered] = useState(false);

  // Email Verification State (after signup)
  const [signupSent, setSignupSent] = useState(false);
  const [signupSentEmail, setSignupSentEmail] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendVerificationSuccess, setResendVerificationSuccess] = useState<string | null>(null);

  // Password Recovery Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotSentEmail, setForgotSentEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  // URL-based Password Reset State
  const [resetTokenFromUrl, setResetTokenFromUrl] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  // --- React Hook Form Instances with Zod Validation ---
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: isLoginSubmitting },
    reset: resetLoginForm,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors, isSubmitting: isSignupSubmitting },
    setValue: setSignupValue,
    reset: resetSignupForm,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: paramRole === 'doctor' ? 'DOCTOR' : paramRole === 'patient' ? 'PATIENT' : (undefined as any),
    },
    mode: 'onTouched',
  });

  const {
    register: registerForgot,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors, isSubmitting: isForgotSubmitting },
    reset: resetForgotForm,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
    mode: 'onTouched',
  });

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors, isSubmitting: isResetSubmitting },
    reset: resetResetForm,
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  // Sync role changes with signup form
  useEffect(() => {
    if (role === 'doctor') {
      setSignupValue('role', 'DOCTOR', { shouldValidate: true, shouldDirty: true });
    } else if (role === 'patient') {
      setSignupValue('role', 'PATIENT', { shouldValidate: true, shouldDirty: true });
    }
  }, [role, setSignupValue]);

  // Detect email verification or password reset tokens in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token') || params.get('resetToken');
    const path = window.location.pathname;

    if ((path.includes('verify-email') || params.has('verifyEmail')) && token) {
      api
        .verifyEmail({ token })
        .then(() => {
          setGlobalSuccess('Your email has been verified successfully! You can now sign in with your credentials.');
          window.history.replaceState({}, document.title, window.location.pathname.replace(/verify-email/g, ''));
        })
        .catch((err: unknown) => {
          setGlobalError(err instanceof Error ? err.message : 'Email verification failed or token expired.');
        });
      return;
    }

    if ((path.includes('reset-password') || params.has('token') || params.has('resetToken')) && token) {
      setResetTokenFromUrl(token);
    }
  }, []);

  // Handle Resend Verification Email
  const handleResendVerification = async (targetEmail: string) => {
    setResendingVerification(true);
    setResendVerificationSuccess(null);
    try {
      await api.resendVerification({ email: targetEmail });
      setResendVerificationSuccess(`A fresh verification email has been dispatched to ${targetEmail}.`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setGlobalError(err.message);
      } else {
        setGlobalError('Failed to resend verification email.');
      }
    } finally {
      setResendingVerification(false);
    }
  };

  // Google OAuth2 initialization
  useEffect(() => {
    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '578283653549-f79dk5hic5oldtidrkikl1s3ai4nnf28.apps.googleusercontent.com';

    const initGoogleAuth = () => {
      if (window.google?.accounts?.id && googleButtonRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response: { credential?: string }) => {
              if (!response.credential) {
                setGlobalError('Google authentication did not return an identity token.');
                return;
              }
              setGlobalError(null);
              try {
                const res = await api.googleAuth({
                  idToken: response.credential,
                  role: role === 'doctor' ? 'DOCTOR' : 'PATIENT',
                });
                if (res.data?.user) {
                  const authedUser = res.data.user;
                  setGlobalSuccess('Google Identity Verified. Establishing session...');
                  setTimeout(() => {
                    onSuccess(authedUser);
                    redirectToDashboard(authedUser);
                  }, 500);
                }
              } catch (err: unknown) {
                if (err instanceof Error) {
                  setGlobalError(err.message);
                } else {
                  setGlobalError('Google Sign-In failed. Please try again.');
                }
              }
            },
          });

          // Google GSI renderButton expects a numeric width between 200 and 400 pixels
          const containerWidth = googleButtonRef.current.parentElement?.offsetWidth || 340;
          const buttonWidth = Math.max(240, Math.min(containerWidth, 380));

          window.google.accounts.id.renderButton(googleButtonRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: buttonWidth,
          });

          // Check if Google iframe was injected into container
          setTimeout(() => {
            if (googleButtonRef.current && googleButtonRef.current.childElementCount > 0) {
              setGoogleIframeRendered(true);
            }
          }, 300);
        } catch (e) {
          console.warn('Google GSI initialization notice:', e);
        }
      }
    };

    initGoogleAuth();
    const interval = setInterval(() => {
      if (window.google?.accounts?.id && googleButtonRef.current) {
        initGoogleAuth();
        if (googleButtonRef.current.childElementCount > 0) {
          setGoogleIframeRendered(true);
          clearInterval(interval);
        }
      }
    }, 400);

    return () => clearInterval(interval);
  }, [role, mode, onSuccess]);

  const handleManualGoogleClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed()) {
          setGlobalError(
            'Google Sign-In prompt could not be displayed. Please ensure http://localhost:5173 is added to Authorized JavaScript Origins in your Google Cloud Console.'
          );
        } else if (notification.isSkippedMoment()) {
          setGlobalError('Google Sign-In prompt was dismissed.');
        }
      });
    } else {
      setGlobalError(
        'Google Identity Services script is unreachable (e.g. adblocker active or no internet connection). Please use standard email/password authentication.'
      );
    }
  };

  // Form Submit Handlers
  const onLogin = async (data: LoginFormData) => {
    setGlobalError(null);
    setGlobalSuccess(null);
    setUnverifiedEmail(null);
    setResendVerificationSuccess(null);
    try {
      const res = await api.login(data);
      if (res.data?.user) {
        const authedUser = res.data.user;

        // Block unverified sign in
        if (!authedUser.isEmailVerified) {
          await api.logout().catch(() => {});
          setUnverifiedEmail(authedUser.email);
          setGlobalError(
            `Your email address (${authedUser.email}) is not verified yet. Please check your inbox and verify your email before signing in.`
          );
          return;
        }

        setGlobalSuccess('Secure Session Established. Redirecting...');
        setTimeout(() => {
          onSuccess(authedUser);
          redirectToDashboard(authedUser);
        }, 500);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setGlobalError(err.message);
      } else {
        setGlobalError('An unexpected error occurred during sign in.');
      }
    }
  };

  const onSignup = async (data: RegisterFormData) => {
    setGlobalError(null);
    setGlobalSuccess(null);
    setUnverifiedEmail(null);
    setResendVerificationSuccess(null);

    if (!role) {
      setGlobalError('Please select whether you are registering as a Patient or Healthcare Practitioner.');
      return;
    }

    try {
      const res = await api.register({
        email: data.email,
        password: data.password,
        role: role === 'doctor' ? 'DOCTOR' : 'PATIENT',
        name: data.name,
      });
      if (res.data?.user) {
        // Clear any auto-set registration cookies so user remains unauthenticated until email verification
        await api.logout().catch(() => {});
        setSignupSentEmail(data.email);
        setSignupSent(true);
        resetSignupForm();
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setGlobalError(err.message);
      } else {
        setGlobalError('An unexpected error occurred during account creation.');
      }
    }
  };

  const onForgotPassword = async (data: ForgotPasswordFormData) => {
    setForgotError(null);
    try {
      await api.forgotPassword(data);
      setForgotSentEmail(data.email);
      setForgotSent(true);
      resetForgotForm();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setForgotError(err.message);
      } else {
        setForgotError('Failed to dispatch password recovery link.');
      }
    }
  };

  const onResetPassword = async (data: ResetPasswordFormData) => {
    if (!resetTokenFromUrl) return;
    setResetError(null);
    try {
      await api.resetPassword({
        token: resetTokenFromUrl,
        newPassword: data.newPassword,
      });
      setGlobalSuccess('Your password has been updated successfully! Please sign in with your new password.');
      setResetTokenFromUrl(null);
      resetResetForm();
      setMode('signin');
      window.history.replaceState({}, document.title, '/login');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setResetError(err.message);
      } else {
        setResetError('Password reset failed. Please request a new link.');
      }
    }
  };

  return (
    <div className="flex flex-col w-full items-center justify-center min-h-[calc(100vh-2rem)] py-12 px-4 relative select-none">
      {/* Split Canvas Clinical Enclave Card */}
      <div className="w-full max-w-4xl bg-surface-container border border-surface-container-highest rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 relative z-10">
        {/* Left Column: Clinical Trust & Security Hero (Desktop & Tablet) */}
        <div className="hidden md:flex md:col-span-5 bg-slate-900 border-r border-surface-container-highest text-white p-8 flex-col justify-between relative overflow-hidden">
          {/* Top Brand Header */}
          <div className="relative z-10">
            <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
              <CuraLinkLogo size={32} mode="dark" />
            </Link>
            <span className="text-[10px] text-emerald-400 font-medium tracking-wide block mt-1.5">
              Verified Clinical Network
            </span>
          </div>

          {/* Center Trust Value Props */}
          <div className="relative z-10 my-auto py-6 flex flex-col gap-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-highest/60 border border-surface-container-highest text-emerald-300 text-[11px] font-medium self-start">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>PMDC &amp; Healthcare Security Compliant</span>
            </div>

            <h2 className="text-2xl font-headline font-bold text-white leading-snug">
              Direct Access to Board-Certified Specialists.
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed">
              Instant appointment scheduling, verified PMDC medical credentials, and real-time consultation records with zero double-booking.
            </p>

            <div className="flex flex-col gap-2.5 text-xs mt-1">
              <div className="flex items-center gap-2.5 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                <Lock className="w-4 h-4 text-primary shrink-0" />
                <span className="text-[11px] text-slate-200">Private &amp; Secure Patient Care</span>
              </div>
              <div className="flex items-center gap-2.5 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                <Activity className="w-4 h-4 text-primary shrink-0" />
                <span className="text-[11px] text-slate-200">Guaranteed Real-Time Slot Booking</span>
              </div>
              <div className="flex items-center gap-2.5 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                <FileCheck className="w-4 h-4 text-primary shrink-0" />
                <span className="text-[11px] text-slate-200">Encrypted Medical Records Vault</span>
              </div>
            </div>
          </div>

          {/* Bottom Security Seals */}
          <div className="relative z-10 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>256-Bit SSL Encrypted</span>
            <span>PMDC Verified Network</span>
          </div>
        </div>

        {/* Right Column: Interactive Enclave Form */}
        <div className="col-span-1 md:col-span-7 p-6 sm:p-8 flex flex-col justify-center bg-surface-container/90">
          {/* Mobile-only Brand Header */}
          <div className="md:hidden flex flex-col items-center justify-center gap-1 mb-5 text-center">
            <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
              <CuraLinkLogo size={32} />
            </Link>
            <p className="text-[10px] text-outline uppercase tracking-wider">Patient &amp; Doctor Portal</p>
          </div>

          {/* Desktop Right Header */}
          <div className="hidden md:block mb-5">
            <h2 className="text-xl font-headline font-bold text-on-surface">
              {mode === 'signin' ? 'Sign In to CuraLink' : 'Create Your Account'}
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">
              {mode === 'signin'
                ? 'Welcome back. Access your appointments and consultations.'
                : 'Join our verified healthcare network as a patient or practitioner.'}
            </p>
          </div>

          {/* Global Enclave Status Alerts */}
          {globalError && (
            <div className="mb-4 p-3 rounded-lg bg-error-container/20 border border-error/40 text-error text-xs flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-error" />
                <span>{globalError}</span>
              </div>
              {unverifiedEmail && (
                <button
                  type="button"
                  onClick={() => handleResendVerification(unverifiedEmail)}
                  disabled={resendingVerification}
                  className="self-start text-[11px] font-semibold text-primary hover:underline cursor-pointer flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{resendingVerification ? 'Sending Email...' : 'Resend Verification Email'}</span>
                </button>
              )}
            </div>
          )}

          {resendVerificationSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-primary-container/20 border border-primary/40 text-primary text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-primary" />
              <span>{resendVerificationSuccess}</span>
            </div>
          )}

          {globalSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-primary-container/20 border border-primary/40 text-primary text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-primary" />
              <span>{globalSuccess}</span>
            </div>
          )}

          {resetTokenFromUrl ? (
            /* URL Password Reset Form */
            <div className="flex flex-col gap-4">
              <div className="text-center mb-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-2">
                  <KeyRound className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-base font-bold text-on-surface">Create New Password</h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Enter and confirm your new secure password.
                </p>
              </div>

              {resetError && (
                <div className="p-3 rounded-lg bg-error-container/20 border border-error/40 text-error text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-error" />
                  <span>{resetError}</span>
                </div>
              )}

              <form onSubmit={handleResetSubmit(onResetPassword)} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface-variant font-semibold" htmlFor="reset-new-password">
                    New Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                    <input
                      id="reset-new-password"
                      type={showResetNewPassword ? 'text' : 'password'}
                      {...registerReset('newPassword')}
                      placeholder="••••••••••••"
                      className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-10 py-2.5 rounded-lg border transition-all ${
                        resetErrors.newPassword ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
                      } focus:outline-none`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetNewPassword(!showResetNewPassword)}
                      className="absolute right-3 text-outline hover:text-on-surface p-1 cursor-pointer"
                    >
                      {showResetNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {resetErrors.newPassword && (
                    <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                      <AlertCircle className="w-3.5 h-3.5 text-error" />
                      {resetErrors.newPassword.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface-variant font-semibold" htmlFor="reset-confirm-password">
                    Confirm New Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                    <input
                      id="reset-confirm-password"
                      type={showResetConfirmPassword ? 'text' : 'password'}
                      {...registerReset('confirmPassword')}
                      placeholder="••••••••••••"
                      className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-10 py-2.5 rounded-lg border transition-all ${
                        resetErrors.confirmPassword ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
                      } focus:outline-none`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                      className="absolute right-3 text-outline hover:text-on-surface p-1 cursor-pointer"
                    >
                      {showResetConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {resetErrors.confirmPassword && (
                    <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                      <AlertCircle className="w-3.5 h-3.5 text-error" />
                      {resetErrors.confirmPassword.message}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isResetSubmitting}
                  className="w-full py-2.5 rounded-lg bg-primary text-on-primary text-xs font-semibold flex items-center justify-center gap-2 hover:bg-primary-fixed transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isResetSubmitting ? 'Updating Password...' : 'Save New Password'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetTokenFromUrl(null);
                    resetResetForm();
                    window.history.replaceState({}, document.title, '/login');
                  }}
                  className="w-full text-center text-xs text-on-surface-variant hover:text-on-surface py-1 cursor-pointer"
                >
                  Cancel &amp; Return to Sign In
                </button>
              </form>
            </div>
          ) : signupSent ? (
            /* Real-world Check Your Inbox Screen after Registration */
            <div className="flex flex-col items-center text-center py-6 gap-3">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shadow-xs">
                <Mail className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface">Verify Your Email Address</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed max-w-sm">
                We have dispatched an official verification email to <span className="text-on-surface font-semibold">{signupSentEmail}</span>.
                Please check your inbox (and spam/junk folder) and click the verification link to activate your {role === 'doctor' ? 'doctor' : 'patient'} account.
              </p>

              <div className="w-full mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSignupSent(false);
                    switchMode('signin');
                  }}
                  className="w-full py-2.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-fixed transition-colors cursor-pointer shadow-xs"
                >
                  Proceed to Sign In
                </button>

                <button
                  type="button"
                  onClick={() => handleResendVerification(signupSentEmail)}
                  disabled={resendingVerification}
                  className="w-full py-2 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest text-xs font-semibold cursor-pointer transition-colors"
                >
                  {resendingVerification ? 'Resending...' : 'Resend Verification Email'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Sign In Form */}
              {mode === 'signin' ? (
                <form onSubmit={handleLoginSubmit(onLogin)} className="flex flex-col gap-4">
                  {/* Email Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-on-surface-variant font-semibold tracking-wide" htmlFor="login-email">
                      Email Address
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                      <input
                        id="login-email"
                        type="email"
                        {...registerLogin('email')}
                        placeholder="your.email@example.com"
                        className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-4 py-2.5 rounded-lg border transition-all ${
                          loginErrors.email ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
                        } focus:outline-none`}
                      />
                    </div>
                    {loginErrors.email && (
                      <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 text-error" />
                        {loginErrors.email.message}
                      </span>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] text-on-surface-variant font-semibold tracking-wide" htmlFor="login-password">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotOpen(true);
                          setForgotError(null);
                          setForgotSent(false);
                        }}
                        className="text-[11px] text-secondary hover:text-secondary-fixed transition-colors font-medium cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <Lock className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        {...registerLogin('password')}
                        placeholder="••••••••••••"
                        className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-10 py-2.5 rounded-lg border transition-all ${
                          loginErrors.password ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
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
                    {loginErrors.password && (
                      <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 text-error" />
                        {loginErrors.password.message}
                      </span>
                    )}
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={isLoginSubmitting}
                    className="w-full mt-2 py-3 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-fixed shadow-xs transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoginSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                        <span>Signing in...</span>
                      </span>
                    ) : (
                      <span>Sign In</span>
                    )}
                  </button>
                </form>
              ) : (
                /* Create Account Form */
                <form onSubmit={handleSignupSubmit(onSignup)} className="flex flex-col gap-4">
                  {/* Explicit Role Selection (Compulsory, No Silent Default) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-on-surface-variant font-semibold tracking-wide">
                      Select Account Type <span className="text-error">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRole('patient')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          role === 'patient'
                            ? 'bg-primary/10 border-primary text-primary shadow-xs'
                            : 'bg-surface-container-lowest border-surface-container-highest text-on-surface-variant hover:border-outline-variant/60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <HeartPulse className={`w-4 h-4 ${role === 'patient' ? 'text-primary' : 'text-on-surface-variant'}`} />
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] ${
                              role === 'patient' ? 'border-primary bg-primary text-on-primary font-bold' : 'border-outline/40'
                            }`}
                          >
                            {role === 'patient' ? '✓' : ''}
                          </div>
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${role === 'patient' ? 'text-primary' : 'text-on-surface'}`}>
                            Patient
                          </p>
                          <p className="text-[10px] text-outline mt-0.5">Book consultations</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole('doctor')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          role === 'doctor'
                            ? 'bg-primary/10 border-primary text-primary shadow-xs'
                            : 'bg-surface-container-lowest border-surface-container-highest text-on-surface-variant hover:border-outline-variant/60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Stethoscope className={`w-4 h-4 ${role === 'doctor' ? 'text-primary' : 'text-on-surface-variant'}`} />
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] ${
                              role === 'doctor' ? 'border-primary bg-primary text-on-primary font-bold' : 'border-outline/40'
                            }`}
                          >
                            {role === 'doctor' ? '✓' : ''}
                          </div>
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${role === 'doctor' ? 'text-primary' : 'text-on-surface'}`}>
                            Doctor / Specialist
                          </p>
                          <p className="text-[10px] text-outline mt-0.5">Manage practice &amp; slots</p>
                        </div>
                      </button>
                    </div>
                    {signupErrors.role && (
                      <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 text-error" />
                        {signupErrors.role.message}
                      </span>
                    )}
                  </div>

                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-on-surface-variant font-semibold tracking-wide" htmlFor="signup-name">
                      Full Legal Name <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <User className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                      <input
                        id="signup-name"
                        type="text"
                        {...registerSignup('name')}
                        placeholder={role === 'doctor' ? 'Dr. Sarah Jenkins' : 'Sarah Jenkins'}
                        className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-4 py-2.5 rounded-lg border transition-all ${
                          signupErrors.name ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
                        } focus:outline-none`}
                      />
                    </div>
                    {signupErrors.name && (
                      <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 text-error" />
                        {signupErrors.name.message}
                      </span>
                    )}
                  </div>

                  {/* Email Address */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-on-surface-variant font-semibold tracking-wide" htmlFor="signup-email">
                      {role === 'doctor' ? 'Doctor / Clinic Email' : 'Email Address'} <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                      <input
                        id="signup-email"
                        type="email"
                        {...registerSignup('email')}
                        placeholder={role === 'doctor' ? 'doctor@hospital.org' : 'patient@gmail.com'}
                        className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-4 py-2.5 rounded-lg border transition-all ${
                          signupErrors.email ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
                        } focus:outline-none`}
                      />
                    </div>
                    {signupErrors.email && (
                      <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 text-error" />
                        {signupErrors.email.message}
                      </span>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-on-surface-variant font-semibold tracking-wide" htmlFor="signup-password">
                      Create Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        {...registerSignup('password')}
                        placeholder="••••••••••••"
                        className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-10 py-2.5 rounded-lg border transition-all ${
                          signupErrors.password ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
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
                    {signupErrors.password ? (
                      <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 text-error" />
                        {signupErrors.password.message}
                      </span>
                    ) : (
                      <span className="text-[10px] text-outline">
                        Must be 8-128 chars with uppercase, lowercase, number, and special character.
                      </span>
                    )}
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={isSignupSubmitting}
                    className="w-full mt-2 py-3 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-fixed shadow-xs transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSignupSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                        <span>Creating Account...</span>
                      </span>
                    ) : (
                      <span>{role === 'doctor' ? 'Create Doctor Account' : 'Create Patient Account'}</span>
                    )}
                  </button>
                </form>
              )}

              {/* Visual Separator */}
              <div className="relative my-6 flex items-center justify-center">
                <div className="w-full h-px bg-surface-container-highest" />
                <span className="absolute px-3 bg-surface-container-low text-[11px] font-semibold text-outline uppercase tracking-wider">
                  or continue with
                </span>
              </div>

              {/* Federated Authentication: Official Google Sign-In Button with Fallback */}
              <div className="flex flex-col gap-2.5 items-center justify-center min-h-[44px] w-full">
                <div
                  ref={googleButtonRef}
                  className={`w-full flex justify-center ${!googleIframeRendered ? 'hidden' : ''}`}
                />

                {!googleIframeRendered && (
                  <button
                    type="button"
                    onClick={handleManualGoogleClick}
                    className="w-full max-w-[380px] h-11 px-4 rounded-lg border border-outline-variant/40 bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-high transition-colors flex items-center justify-center gap-3 cursor-pointer shadow-2xs"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.87c2.26-2.09 3.67-5.17 3.67-9.15z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3.05c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.28v3.15C3.26 21.36 7.34 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.28C.46 8.23 0 10.06 0 12s.46 3.77 1.28 5.39l3.99-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.28 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                )}
              </div>
              {/* Direct Route Alternate Link */}
              <div className="mt-5 text-center">
                {mode === 'signin' ? (
                  <p className="text-xs text-on-surface-variant">
                    Don't have an account yet?{' '}
                    <Link
                      to={`/register${role === 'doctor' ? '?role=doctor' : ''}`}
                      className="font-bold text-primary hover:underline"
                    >
                      Create an account
                    </Link>
                  </p>
                ) : (
                  <p className="text-xs text-on-surface-variant">
                    Already have an account?{' '}
                    <Link
                      to={`/login${role === 'doctor' ? '?role=doctor' : ''}`}
                      className="font-bold text-primary hover:underline"
                    >
                      Sign in here
                    </Link>
                  </p>
                )}
              </div>
            </>
          )}

          {/* Security & Encryption Guarantee Footer */}
          <div className="mt-6 pt-4 flex flex-col items-center text-center gap-1.5 border-t border-surface-container-highest">
            <div className="flex items-center gap-1.5 text-on-surface-variant text-[11px] font-semibold">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>End-to-end 256-bit clinical encryption</span>
            </div>
            <p className="text-[11px] text-outline">
              Your medical records and consultation history remain private and securely encrypted.
            </p>
            <div className="mt-2 pt-2 border-t border-outline-variant/20 w-full flex justify-center">
              <Link
                to="/admin/login"
                className="text-[11px] text-outline hover:text-primary transition-colors inline-flex items-center gap-1"
              >
                <span>Healthcare Administrator?</span>
                <span className="font-semibold underline">Access Admin Portal &rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Password Recovery Modal */}
      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-surface-container-low rounded-xl p-6 border border-surface-container-high shadow-2xl relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-on-surface">Reset Password</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsForgotOpen(false);
                  setForgotError(null);
                  setForgotSent(false);
                  resetForgotForm();
                }}
                className="text-outline hover:text-on-surface p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {forgotError && (
              <div className="mb-4 p-3 rounded-lg bg-error-container/20 border border-error/40 text-error text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-error" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSent ? (
              <div className="flex flex-col items-center text-center py-4 gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-sm font-bold text-on-surface">Check Your Inbox</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs">
                  If an account exists with <span className="text-on-surface font-semibold">{forgotSentEmail}</span>, we have sent instructions to reset your password. Please check your inbox and click the link in that email to proceed.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotOpen(false);
                    setForgotSent(false);
                    resetForgotForm();
                  }}
                  className="mt-2 w-full py-2.5 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest text-xs font-semibold cursor-pointer transition-colors"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit(onForgotPassword)} className="flex flex-col gap-4">
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Enter your registered email address and we'll send you a secure link to reset your password.
                </p>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface-variant font-semibold" htmlFor="forgot-email-input">
                    Account Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
                    <input
                      id="forgot-email-input"
                      type="email"
                      {...registerForgot('email')}
                      placeholder="name@example.com"
                      className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-xs pl-10 pr-3.5 py-2.5 rounded-lg border transition-all ${
                        forgotErrors.email ? 'border-error focus:border-error' : 'border-outline-variant/30 focus:border-primary'
                      } focus:outline-none`}
                    />
                  </div>
                  {forgotErrors.email && (
                    <span className="text-[11px] text-error flex items-center gap-1 mt-0.5">
                      <AlertCircle className="w-3.5 h-3.5 text-error" />
                      {forgotErrors.email.message}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isForgotSubmitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-primary text-on-primary text-xs font-semibold flex items-center justify-center gap-2 hover:bg-primary-fixed transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isForgotSubmitting ? 'Sending Link...' : 'Send Reset Link'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthEnclave;
