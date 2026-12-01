import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Lock,
  FileCheck,
  Clock,
  Award,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Stethoscope,
  Users,
  Database,
  Cpu,
  KeyRound,
  FileText,
  BadgeCheck,
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'PATIENTS' | 'DOCTORS'>('PATIENTS');

  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. HERO HEADER WITH HIGH-TECH CLINICAL VIBE */}
      <section className="relative w-full pt-12 pb-14 lg:pt-20 lg:pb-20 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto overflow-hidden">
        <div className="absolute top-0 right-1/4 -mr-20 -mt-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-semibold mb-5">
            <Cpu className="w-4 h-4" />
            <span>Reliable Healthcare Scheduling</span>
          </div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-5xl lg:text-6xl text-on-surface tracking-tight leading-tight">
            How <span className="text-primary">CuraLink</span> Works.
          </h1>
          <p className="mt-4 text-xs sm:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Book top verified doctors in minutes. Pick an open time, get immediate confirmation, and consult with total confidence.
          </p>

          {/* Audience Toggle Tabs */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-surface-container border border-surface-container-highest shadow-xs">
            <button
              onClick={() => setActiveTab('PATIENTS')}
              className={`px-7 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'PATIENTS'
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>For Healthcare Patients</span>
            </button>
            <button
              onClick={() => setActiveTab('DOCTORS')}
              className={`px-7 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'DOCTORS'
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>For Medical Doctors</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. STEPS WORKFLOW SECTION */}
      <section className="w-full py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {activeTab === 'PATIENTS' ? (
          /* PATIENT WORKFLOW (4 ELEVATED STEPS) */
          <div className="flex flex-col gap-10">
            <div className="text-center max-w-xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Patient Journey</span>
              <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface mt-1">
                Consult with a Top Specialist in 4 Easy Steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Step 1 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-primary/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    01
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Discovery
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-primary transition-colors">
                  Find Your Specialist
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Search by medical department, doctor credentials, or specific clinical symptoms. Filter by consultation fee and verify PMDC licensure.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>PMDC Verified Badges</span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-secondary/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    02
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Live Calendar
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-secondary transition-colors">
                  Select Your Convenient Time
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Browse open times over the next 14 days. Times are shown in your local timezone so you always know when to join.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-primary font-medium">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Live Availability</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-primary/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    03
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    15-Min Hold
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  Instant 15-Min Lock
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Your chosen slot is placed on an instant 15-minute hold for you, giving you plenty of time to review details without losing your slot.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Reserved Just For You</span>
                </div>
              </div>

              {/* Step 4 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-emerald-500/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    04
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Care Delivery
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  Consult &amp; Secure Records
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Join your authenticated consultation session, share diagnostic lab reports, and access digital prescriptions anytime in your private patient vault.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <FileCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Lifetime Health Vault</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <Link
                to="/doctors"
                className="px-8 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-primary/20"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Find and Book a Doctor Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* DOCTOR WORKFLOW (4 ELEVATED STEPS) */
          <div className="flex flex-col gap-10">
            <div className="text-center max-w-xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">Practitioner Journey</span>
              <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface mt-1">
                Grow Your Practice on CuraLink
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Step 1 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-primary/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    01
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Application
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-primary transition-colors">
                  Submit Credentials
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Register with your national medical license number (PMDC / Medical Board), clinical experience, specialty department, and hospital affiliations.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-primary font-medium">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>Simple Registration</span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-secondary/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    02
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Compliance
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-secondary transition-colors">
                  Registry Validation
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Our clinical compliance desk verifies your medical license against official registries. Approved doctors receive verified directory badges.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-secondary font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>24-48 Hr Fast Track</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-primary/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-tertiary/10 text-tertiary flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    03
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Autonomy
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-primary transition-colors">
                  Set Availability Rules
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Configure recurring weekly hours, buffer times between sessions, consultation fees, and custom vacation overrides.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-primary font-medium">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Full Schedule Control</span>
                </div>
              </div>

              {/* Step 4 */}
              <div className="group p-7 rounded-3xl bg-surface border border-surface-container-highest hover:border-emerald-500/50 flex flex-col gap-4 shadow-xs hover:shadow-xl transition-all duration-300 relative">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base shadow-xs group-hover:scale-105 transition-transform">
                    04
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-outline px-2 py-0.5 rounded-full bg-surface-container-high">
                    Growth
                  </span>
                </div>
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  Consult &amp; Get Paid
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Manage patient bookings through your dedicated doctor dashboard, review medical histories, and receive guaranteed payouts.
                </p>
                <div className="mt-auto pt-4 border-t border-surface-container-highest/60 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>Guaranteed Settlements</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <Link
                to="/register?role=doctor"
                className="px-8 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-primary/20"
              >
                <Award className="w-4 h-4" />
                <span>Apply for Doctor Credentialing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 3. SAFETY & CONCURRENCY FEATURE HIGHLIGHT */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-surface-container-lowest border-y border-surface-container-highest/60">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="flex flex-col gap-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-semibold w-fit">
              <Database className="w-3.5 h-3.5" />
              <span>Our Reliability Promise</span>
            </div>
            <h3 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface">
              Why Your Appointment Time is Always Guaranteed
            </h3>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              We know how frustrating it is to book a visit and show up only to find the clinic overcrowded. CuraLink connects directly to each doctor’s real-time schedule. Once you reserve a slot, it is immediately locked for you — guaranteed. No surprise cancellations, and no overbooking.
            </p>
          </div>

          <div className="flex flex-col gap-4 p-8 rounded-3xl bg-surface border border-surface-container-highest shadow-lg w-full lg:w-96 shrink-0">
            <h4 className="text-xs font-bold uppercase tracking-wider text-outline flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-primary" />
              <span>Our Standards of Care</span>
            </h4>
            <div className="space-y-3.5 pt-2">
              <div className="flex items-center gap-3 text-xs text-on-surface font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Instant Guaranteed Appointment Slot</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-on-surface font-semibold">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>15-Minute Reserved Hold While You Review</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-on-surface font-semibold">
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                <span>Automated Reminders &amp; Calendar Sync</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-on-surface font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Encrypted &amp; Confidential Medical Records</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorksPage;
