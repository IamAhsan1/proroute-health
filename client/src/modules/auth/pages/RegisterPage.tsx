import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  AlertCircle,
  HeartPulse,
  Stethoscope,
  Loader2,
  ArrowRight,
  MailCheck,
} from 'lucide-react';
import { api, UserProfile } from '../../../api/client';
import { registerFormSchema, RegisterFormData } from '../../../schemas/auth.schema';
import { GoogleAuthButton } from '../components/GoogleAuthButton';

interface RegisterPageProps {
  currentUser?: UserProfile | null;
  onSuccess: (user: UserProfile) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ currentUser, onSuccess }) => {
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

  if (currentUser) {
    redirectToDashboard(currentUser);
  }

  // Pre-select role if URL explicitly provided (e.g. /register?role=doctor)
  const searchParams = new URLSearchParams(location.search);
  const paramRole = searchParams.get('role');

  const [role, setRole] = useState<'patient' | 'doctor' | null>(() => {
    if (paramRole === 'doctor') return 'doctor';
    if (paramRole === 'patient') return 'patient';
    return null; // explicit choice required
  });

  const [showPassword, setShowPassword] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [signupSentEmail, setSignupSentEmail] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendSuccess, setResendSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    reset,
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

  const handleRoleSelect = (selectedRole: 'patient' | 'doctor') => {
    setRole(selectedRole);
    setValue('role', selectedRole === 'doctor' ? 'DOCTOR' : 'PATIENT', {
      shouldValidate: true,
      shouldDirty: true,
    });
    setGlobalError(null);
  };

  const onRegister = async (data: RegisterFormData) => {
    setGlobalError(null);

    if (!role) {
      setGlobalError('Please select whether you are registering as a Patient or Doctor.');
      return;
    }

    try {
      const res = await api.register({
        name: data.name,
        email: data.email,
        password: data.password,
        role: role === 'doctor' ? 'DOCTOR' : 'PATIENT',
      });

      if (res.data?.user) {
        // Clear any auto-set cookie so user stays unauthenticated until verification
        await api.logout().catch(() => {});
        setSignupSentEmail(data.email);
        reset();
      }
    } catch (err: unknown) {
      setGlobalError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    }
  };

  const handleResend = async () => {
    if (!signupSentEmail) return;
    setResendingEmail(true);
    setResendSuccess(null);
    try {
      await api.resendVerification({ email: signupSentEmail });
      setResendSuccess(`Fresh verification link dispatched to ${signupSentEmail}.`);
    } catch (err: unknown) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to resend verification link.');
    } finally {
      setResendingEmail(false);
    }
  };

  // SUCCESS SCREEN (Email Verification Prompt)
  if (signupSentEmail) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 px-4">
        <div className="w-full max-w-md bg-surface-container/90 border border-surface-container-highest rounded-3xl p-8 shadow-2xl text-center space-y-5 animate-in fade-in duration-200">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto shadow-inner">
            <MailCheck className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-xl font-headline font-bold text-on-surface">Verify Your Email Address</h2>
            <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
              We have dispatched a secure clinical activation link to{' '}
              <strong className="text-on-surface font-semibold">{signupSentEmail}</strong>.
            </p>
          </div>

          {resendSuccess && (
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs">
              {resendSuccess}
            </div>
          )}

          <div className="pt-2 space-y-2">
            <Link
              to="/login"
              className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-xs font-bold shadow-md shadow-primary/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Proceed to Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={handleResend}
              disabled={resendingEmail}
              className="w-full py-2.5 rounded-xl border border-surface-container-highest hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {resendingEmail ? 'Resending Link...' : 'Resend Verification Email'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md bg-surface-container/80 border border-surface-container-highest rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto shadow-inner">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-headline font-bold text-on-surface">Create an Account</h1>
          <p className="text-xs text-on-surface-variant">
            Join CuraLink to book verified healthcare consultations
          </p>
        </div>

        {/* Global Error Banner */}
        {globalError && (
          <div className="p-3.5 rounded-xl bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{globalError}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit(onRegister)} className="space-y-4">
          
          {/* Explicit Role Selection (Compulsory, Zero Silent Default) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-on-surface-variant">
              Register as <span className="text-error">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleRoleSelect('patient')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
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
                onClick={() => handleRoleSelect('doctor')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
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
                  <p className="text-[10px] text-outline mt-0.5">Manage practice</p>
                </div>
              </button>
            </div>
            {errors.role && (
              <span className="text-[11px] text-error flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.role.message}
              </span>
            )}
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="signup-name">
              Full Legal Name <span className="text-error">*</span>
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
              <input
                id="signup-name"
                type="text"
                {...register('name')}
                placeholder={role === 'doctor' ? 'Dr. Sarah Jenkins' : 'Sarah Jenkins'}
                className={`w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-sm pl-10 pr-4 py-2.5 rounded-xl border transition-all ${
                  errors.name ? 'border-error focus:ring-1 focus:ring-error' : 'border-surface-container-highest focus:ring-2 focus:ring-primary/40'
                } focus:outline-none`}
              />
            </div>
            {errors.name && (
              <span className="text-[11px] text-error flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.name.message}
              </span>
            )}
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="signup-email">
              {role === 'doctor' ? 'Doctor / Clinic Email' : 'Email Address'} <span className="text-error">*</span>
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
              <input
                id="signup-email"
                type="email"
                {...register('email')}
                placeholder={role === 'doctor' ? 'doctor@hospital.org' : 'patient@example.com'}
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

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1" htmlFor="signup-password">
              Password <span className="text-error">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none" />
              <input
                id="signup-password"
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
            {errors.password ? (
              <span className="text-[11px] text-error flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.password.message}
              </span>
            ) : (
              <span className="text-[10px] text-outline mt-1 block">
                At least 8 chars with uppercase, lowercase, number, and special character.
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
                <span>Create Account</span>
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

        {/* Google OAuth Button */}
        <GoogleAuthButton
          role={role === 'doctor' ? 'DOCTOR' : 'PATIENT'}
          onSuccess={(authedUser) => {
            onSuccess(authedUser);
            redirectToDashboard(authedUser);
          }}
          onError={(err) => setGlobalError(err)}
        />

        {/* Alternate Navigation */}
        <div className="pt-3 border-t border-surface-container-highest/60 text-center">
          <p className="text-xs text-on-surface-variant">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
