import React from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  ShieldCheck,
  Zap,
  Star,
  Users,
  HeartPulse,
  Brain,
  Bone,
  Sparkles,
  Baby,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  BadgeCheck,
} from 'lucide-react';
import { UserProfile } from '../../../api/client';
import { CLINICAL_DOCTOR_ASSETS, PATIENT_AVATARS } from '../../../data/clinicalAssets';

interface LandingPageProps {
  currentUser: UserProfile | null;
  onLogout?: () => void;
}

const FEATURED_SPECIALTIES = [
  { name: 'Cardiology', icon: HeartPulse, count: '14 Specialists', slug: 'cardiology', color: 'text-rose-600 dark:text-rose-500' },
  { name: 'Neurology', icon: Brain, count: '9 Specialists', slug: 'neurology', color: 'text-indigo-600 dark:text-indigo-400' },
  { name: 'Orthopedics', icon: Bone, count: '11 Specialists', slug: 'orthopedics', color: 'text-amber-600 dark:text-amber-500' },
  { name: 'Dermatology', icon: Sparkles, count: '16 Specialists', slug: 'dermatology', color: 'text-emerald-600 dark:text-emerald-400' },
  { name: 'Pediatrics', icon: Baby, count: '12 Specialists', slug: 'pediatrics', color: 'text-sky-600 dark:text-sky-400' },
  { name: 'General Medicine', icon: Stethoscope, count: '24 Specialists', slug: 'general-medicine', color: 'text-teal-600 dark:text-teal-400' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ currentUser }) => {
  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative w-full pt-10 pb-20 lg:pt-16 lg:pb-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Authenticated Fast-Travel Workspace Banner */}
          {currentUser && (
            <div className="mb-8 inline-flex items-center justify-between gap-4 px-4 py-2.5 rounded-2xl bg-surface-container border border-surface-container-highest shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-xs text-on-surface">
                  Welcome back, <strong className="text-primary">{currentUser.patient?.name || currentUser.email.split('@')[0]}</strong>
                </span>
              </div>
              <Link
                to={
                  currentUser.role === 'DOCTOR'
                    ? '/doctor/dashboard'
                    : currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'
                    ? '/admin/dashboard'
                    : '/doctors'
                }
                className="text-xs font-bold text-primary hover:underline"
              >
                <span>
                  {currentUser.role === 'DOCTOR'
                    ? 'My Doctor Workspace'
                    : currentUser.role === 'SUPER_ADMIN'
                    ? 'Super Admin Console'
                    : currentUser.role === 'ADMIN'
                    ? 'Admin Console'
                    : 'Find Specialists'}
                </span>
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy & Symptom Search */}
            <div className="lg:col-span-7 flex flex-col gap-6 z-10 text-left">
              <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-surface-container-high border border-surface-container-highest shadow-xs">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-xs font-semibold tracking-wide uppercase text-on-surface">
                  Verified Healthcare Network
                </span>
                <span className="text-outline text-xs">•</span>
                <span className="text-xs font-semibold text-secondary">Guaranteed Appointments</span>
              </div>

              <h1 className="font-headline font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.15] text-on-surface text-balance">
                Smarter Access. Verified Doctors.{' '}
                <span className="text-primary">
                  Better Care in Minutes.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed text-pretty">
                Find top-rated doctors, book verified appointments instantly, and consult in private — without long waits or crowded waiting rooms.
              </p>

              {/* Primary Call-to-Actions (CTAs) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link
                  to="/doctors"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-[0.98] group"
                >
                  <Calendar className="size-4.5" />
                  <span>Book an Appointment</span>
                  <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  to="/specialties"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-surface-container-highest text-on-surface font-semibold text-sm transition-all hover:border-outline/40 active:scale-[0.98]"
                >
                  <Stethoscope className="size-4.5 text-secondary" />
                  <span>Browse Specialties</span>
                </Link>
              </div>

              {/* Value Highlights Pills */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-on-surface-variant">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                  PMDC Verified Specialists
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                  Guaranteed Zero Double-Booking
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                  Instant Online Scheduling
                </span>
              </div>

              {/* Micro Metrics & Patient Social Proof */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-surface-container-highest/60 max-w-2xl mt-2">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2.5 overflow-hidden">
                    {PATIENT_AVATARS.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt="Patient consultation"
                        className="inline-block size-9 rounded-full ring-2 ring-surface object-cover shadow-xs"
                      />
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-xs font-bold text-on-surface tabular-nums">
                      <span>4.9 / 5.0</span>
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, idx) => (
                          <Star key={idx} className="size-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-on-surface-variant font-medium">
                      From 2,400+ verified consultations
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 divide-x divide-surface-container-highest/60">
                  <div className="pl-4 first:pl-0 tabular-nums">
                    <span className="font-headline font-extrabold text-xl text-on-surface block">
                      100<span className="text-primary">%</span>
                    </span>
                    <span className="text-[11px] text-on-surface-variant font-medium">PMDC Verified</span>
                  </div>
                  <div className="pl-6 tabular-nums">
                    <span className="font-headline font-extrabold text-xl text-primary block">
                      100<span className="text-primary">%</span>
                    </span>
                    <span className="text-[11px] text-on-surface-variant font-medium">Time Guaranteed</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Clinical Showcase: Human Doctor Showcase with Floating Badges */}
            <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md">
                
                {/* Glow Backdrop */}
                <div className="absolute -inset-2 bg-gradient-to-tr from-primary/20 via-secondary/15 to-emerald-500/20 rounded-3xl blur-2xl opacity-70 -z-10" />

                {/* Primary Doctor Portrait Showcase Card */}
                <div className="w-full bg-surface-container/90 backdrop-blur-xl rounded-3xl border border-surface-container-highest/80 shadow-2xl overflow-hidden group">
                  
                  {/* Photo Container */}
                  <div className="relative h-80 sm:h-88 w-full overflow-hidden bg-slate-900">
                    <img
                      src={CLINICAL_DOCTOR_ASSETS[0].avatarUrl}
                      alt={CLINICAL_DOCTOR_ASSETS[0].name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    
                    {/* Dark gradient overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                    {/* Top Right Live Practitioner Indicator */}
                    <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/10 text-emerald-400 text-xs font-semibold shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Accepting Patients</span>
                    </div>

                    {/* In-Photo Doctor Info */}
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded-md bg-primary/80 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white">
                          Featured Specialist
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-md text-[10px] font-semibold text-slate-200">
                          {CLINICAL_DOCTOR_ASSETS[0].experience}
                        </span>
                      </div>
                      <h3 className="font-headline font-bold text-xl text-white flex items-center gap-1.5">
                        <span>{CLINICAL_DOCTOR_ASSETS[0].name}</span>
                        <BadgeCheck className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">
                        {CLINICAL_DOCTOR_ASSETS[0].specialty}
                      </p>
                    </div>
                  </div>

                  {/* Card Bottom Meta & Booking Trigger */}
                  <div className="p-4 sm:p-5 bg-surface-container space-y-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-on-surface font-semibold">
                        <Clock className="size-3.5 text-primary" />
                        <span>Next Slot: <strong className="text-primary tabular-nums">{CLINICAL_DOCTOR_ASSETS[0].nextSlot}</strong></span>
                      </div>
                      <div className="flex items-center gap-1 text-on-surface-variant font-medium tabular-nums">
                        <Star className="size-3.5 text-amber-400 fill-amber-400" />
                        <span>{CLINICAL_DOCTOR_ASSETS[0].rating} ({CLINICAL_DOCTOR_ASSETS[0].reviewsCount} reviews)</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        to="/doctors"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                      >
                        <Calendar className="size-3.5" />
                        <span>Book Instant Slot</span>
                      </Link>
                      <Link
                        to="/doctors"
                        className="py-2.5 px-3 rounded-xl border border-surface-container-highest hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-colors"
                        aria-label="Browse specialist directory"
                      >
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Floating Decorative Badges (Visual Depth & Credibility) */}
                <div className="hidden sm:flex items-center gap-2.5 p-3 rounded-2xl bg-surface/90 backdrop-blur-xl border border-surface-container-highest shadow-xl absolute -bottom-5 -left-6 z-20 animate-in slide-in-from-left duration-500">
                  <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-on-surface">Verified Doctor</p>
                    <p className="text-[10px] text-on-surface-variant tabular-nums">PMDC License #48291-P Active</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2 p-2.5 px-3 rounded-xl bg-surface/90 backdrop-blur-xl border border-surface-container-highest shadow-lg absolute -top-4 -left-4 z-20">
                  <Zap className="size-4 text-amber-500" />
                  <span className="text-[11px] font-bold text-on-surface">Guaranteed Confirmed Booking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED TOP SPECIALISTS SHOWCASE */}
      <section className="w-full py-16 bg-surface px-4 sm:px-6 lg:px-8 border-t border-surface-container-highest/60">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold tracking-wide uppercase mb-2">
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>Verified Practitioners</span>
              </div>
              <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface">
                Consult with Top Clinical Specialists
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-xl">
                Board-certified physicians verified by Pakistan Medical &amp; Dental Council with real-time online scheduling.
              </p>
            </div>
            <Link
              to="/doctors"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1 shrink-0"
            >
              <span>View all 40+ doctors</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CLINICAL_DOCTOR_ASSETS.map((doc) => (
              <div
                key={doc.id}
                className="bg-surface-container/70 rounded-3xl border border-surface-container-highest/80 shadow-xs hover:border-primary/50 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group hover:-translate-y-1"
              >
                {/* Photo & Live Tag */}
                <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                  <img
                    src={doc.avatarUrl}
                    alt={doc.name}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/10 text-emerald-400 text-[10px] font-bold">
                    ● ACTIVE
                  </span>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="text-[10px] text-slate-300 font-mono">{doc.hospital}</p>
                    <h3 className="font-headline font-bold text-base text-white flex items-center gap-1">
                      <span>{doc.name}</span>
                      <BadgeCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    </h3>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-4 flex flex-col justify-between flex-1 gap-3.5">
                  <div className="space-y-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-secondary/10 text-secondary text-[11px] font-bold">
                      {doc.specialty}
                    </span>
                    <p className="text-[11px] text-on-surface-variant font-medium">
                      {doc.credentials} • {doc.experience}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-surface-container-highest/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 font-bold text-on-surface">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span>{doc.rating}</span>
                      <span className="text-[10px] text-outline font-normal">({doc.reviewsCount})</span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-primary font-semibold">
                      <Clock className="w-3 h-3" />
                      <span>{doc.nextSlot}</span>
                    </div>
                  </div>

                  <Link
                    to="/doctors"
                    className="w-full py-2.5 px-3 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Consultation</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SPECIALTIES BENTO TAXONOMY */}
      <section className="w-full py-16 bg-surface-container-low/50 border-t border-surface-container-highest/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-primary font-bold">
                Medical Specialties
              </span>
              <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface mt-1">
                Explore Clinical Departments
              </h2>
            </div>
            <Link
              to="/specialties"
              className="text-xs font-semibold text-primary hover:underline"
            >
              <span>View All Specialties</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {FEATURED_SPECIALTIES.map((spec) => {
              const Icon = spec.icon;
              return (
                <Link
                  key={spec.slug}
                  to={`/doctors?specialty=${encodeURIComponent(spec.slug)}`}
                  className="p-5 rounded-2xl bg-surface hover:bg-surface-container border border-surface-container-highest/80 hover:border-primary/50 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col gap-3 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className={`w-5 h-5 ${spec.color}`} />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-sm text-on-surface group-hover:text-primary transition-colors">
                      {spec.name}
                    </h3>
                    <span className="text-[11px] text-outline font-mono block mt-0.5">
                      {spec.count}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS IN 3 STEPS */}
      <section className="w-full py-20 bg-surface-container-low/40 border-t border-surface-container-highest/60 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-[circle_at_top,_var(--tw-gradient-stops)] from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col gap-12 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simple &amp; Reliable</span>
            </div>
            <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface">
              How CuraLink Works
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Book quality medical care in three simple steps — no phone calls, no waiting, no uncertainty.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest/80 hover:border-primary/40 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col gap-4 relative">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                  01
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary/80 bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10">
                  Step 1
                </span>
              </div>
              <h3 className="text-lg font-bold text-on-surface group-hover:text-primary transition-colors">
                Find Your Specialist
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Browse verified medical doctors by specialty, check qualifications and real patient reviews, and see live available consultation hours.
              </p>
              <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-2 text-[11px] text-on-surface-variant">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Verified Specialist Doctors</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest/80 hover:border-primary/40 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col gap-4 relative">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                  02
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-secondary bg-secondary/10 px-2.5 py-1 rounded-full border border-secondary/20">
                  Step 2
                </span>
              </div>
              <h3 className="text-lg font-bold text-on-surface group-hover:text-secondary transition-colors">
                Choose Time &amp; Confirm
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Pick a time slot that suits you best. Your selected time is instantly reserved and confirmed, so you never have to worry about long clinic waits.
              </p>
              <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-2 text-[11px] text-on-surface-variant">
                <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                <span>Instant Guaranteed Confirmation</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest/80 hover:border-primary/40 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col gap-4 relative">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                  03
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  Step 3
                </span>
              </div>
              <h3 className="text-lg font-bold text-on-surface group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Consult &amp; Stay Healthy
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Meet your doctor at the clinic or online. Receive your digital prescription, treatment plan, and follow-up guidance straight to your private portal.
              </p>
              <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-2 text-[11px] text-on-surface-variant">
                <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Instant Digital Prescriptions</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PATIENT & DOCTOR ONBOARDING DOCK */}
      <section className="w-full py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Patient Card */}
          <div className="rounded-3xl bg-surface-container border border-surface-container-highest p-8 shadow-sm flex flex-col justify-between gap-6">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface">For Healthcare Patients</h3>
              <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                Receive prompt medical consultations from the privacy of your home. Consult via real-time messaging, review doctor credentials, and store medical lab reports securely.
              </p>
            </div>
            <Link
              to="/doctors"
              className="text-xs font-bold text-secondary hover:underline"
            >
              <span>Find a doctor and book slot</span>
            </Link>
          </div>

          {/* Practitioner Card */}
          <div className="rounded-3xl bg-surface-container border border-surface-container-highest p-8 shadow-sm flex flex-col justify-between gap-6">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface">For Medical Practitioners</h3>
              <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                Expand your clinical practice. Submit your PMDC license for fast accreditation, manage your weekly consultation windows, and conduct secure telehealth appointments.
              </p>
            </div>
            <Link
              to="/auth?role=doctor"
              className="text-xs font-bold text-primary hover:underline"
            >
              <span>Apply for Doctor Accreditation</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
