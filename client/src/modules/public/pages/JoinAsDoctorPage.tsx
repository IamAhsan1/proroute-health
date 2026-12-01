import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  Clock,
  ShieldCheck,
  Stethoscope,
  ArrowRight,
  TrendingUp,
  FileCheck,
  Zap,
  CheckCircle2,
  DollarSign,
  BadgeCheck,
  Lock,
} from 'lucide-react';
import { CLINICAL_DOCTOR_ASSETS } from '../../../data/clinicalAssets';

export const JoinAsDoctorPage: React.FC = () => {
  // Interactive Practice Calculator state
  const [patientsPerWeek, setPatientsPerWeek] = useState<number>(20);
  const [feePerPatient, setFeePerPatient] = useState<number>(2500);

  const estimatedMonthlyGross = patientsPerWeek * feePerPatient * 4;

  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. HERO SECTION WITH CLINICAL CREDIBILITY */}
      <section className="relative w-full pt-12 pb-16 lg:pt-20 lg:pb-28 px-4 sm:px-6 lg:px-8 border-b border-surface-container-highest/60 bg-gradient-to-b from-surface-container-lowest via-background to-background relative overflow-hidden">
        <div className="absolute top-0 right-1/4 -mr-20 -mt-20 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-12 relative z-10">
          {/* Left Text Column */}
          <div className="flex-1 text-center lg:text-left flex flex-col items-center lg:items-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-semibold mb-6">
              <Award className="w-4 h-4" />
              <span>Accredited Physician Network &amp; Practice Autonomy</span>
            </div>

            <h1 className="font-headline font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight text-on-surface leading-tight">
              Expand Your Medical Practice with <span className="text-primary">Clinical Autonomy</span>.
            </h1>

            <p className="mt-6 text-xs sm:text-base text-on-surface-variant max-w-xl leading-relaxed">
              Join CuraLink’s network of verified medical specialists. Set your own consultation hours, define your own fees, and connect with patients seamlessly through our secure portal.
            </p>

            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <Link
                to="/register?role=doctor"
                className="px-6 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-primary/20"
              >
                <Award className="w-4 h-4" />
                <span>Apply for Credentialing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="px-6 py-3.5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-surface-container-highest text-on-surface font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all"
              >
                <Clock className="w-4 h-4 text-primary" />
                <span>How CuraLink Works</span>
              </Link>
            </div>

            {/* Quick Trust Checks */}
            <div className="mt-8 pt-6 border-t border-surface-container-highest/60 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-on-surface-variant">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>PMDC Registry Fast-Track</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>100% Retained Fee Model</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-secondary" />
                <span>Encrypted Patient Vault</span>
              </div>
            </div>
          </div>

          {/* Right Floating Doctor Card Showcase */}
          <div className="w-full max-w-md lg:w-96 shrink-0 relative">
            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest shadow-xl flex flex-col gap-5 relative overflow-hidden">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={CLINICAL_DOCTOR_ASSETS[1].avatarUrl}
                    alt={CLINICAL_DOCTOR_ASSETS[1].name}
                    className="w-16 h-16 rounded-2xl object-cover border border-surface-container-highest"
                  />
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-surface"></span>
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-headline font-bold text-base text-on-surface">
                      {CLINICAL_DOCTOR_ASSETS[1].name}
                    </h3>
                    <BadgeCheck className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs text-primary font-medium">
                    {CLINICAL_DOCTOR_ASSETS[1].specialty}
                  </span>
                  <p className="text-[11px] text-outline mt-0.5">
                    {CLINICAL_DOCTOR_ASSETS[1].hospital}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-surface-container-highest/60 text-xs">
                <div className="p-2.5 rounded-xl bg-surface-container-high/40">
                  <span className="text-[10px] text-outline uppercase font-bold block">Active Patients</span>
                  <strong className="text-sm font-bold text-on-surface">320+ consultations</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-surface-container-high/40">
                  <span className="text-[10px] text-outline uppercase font-bold block">Slot Occupancy</span>
                  <strong className="text-sm font-bold text-emerald-600 dark:text-emerald-400">96% Confirmed</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-xs text-primary font-medium flex items-center justify-between">
                <span>Verified PMDC Practitioner</span>
                <span className="font-mono text-[11px]">Badge #77412-A</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE ESTIMATED PRACTICE EARNINGS CALCULATOR */}
      <section className="w-full py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl bg-surface-container border border-surface-container-highest p-6 sm:p-10 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <DollarSign className="w-3.5 h-3.5" />
              <span>Practice Earnings Estimator</span>
            </div>
            <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface">
              See How Much You Can Earn on CuraLink
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Physicians maintain 100% pricing control. Adjust the sliders to estimate your potential monthly gross consultation revenue.
            </p>

            <div className="space-y-4 pt-2 max-w-md">
              <div>
                <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                  <span>Patients Consulted / Week:</span>
                  <span className="text-primary font-bold">{patientsPerWeek} consultations</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  step="5"
                  value={patientsPerWeek}
                  onChange={(e) => setPatientsPerWeek(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                  <span>Your Fee Per Consultation:</span>
                  <span className="text-primary font-bold">Rs. {feePerPatient.toLocaleString('en-PK')}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="10000"
                  step="500"
                  value={feePerPatient}
                  onChange={(e) => setFeePerPatient(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-surface border border-surface-container-highest text-center shrink-0 w-full sm:w-80 shadow-md space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-outline block">
              Estimated Monthly Gross
            </span>
            <div className="font-headline font-extrabold text-3xl sm:text-4xl text-emerald-600 dark:text-emerald-400">
              Rs. {estimatedMonthlyGross.toLocaleString('en-PK')}
            </div>
            <p className="text-[11px] text-on-surface-variant leading-relaxed">
              Based on {patientsPerWeek * 4} consultations per month with direct automated bank settlement.
            </p>
            <Link
              to="/register?role=doctor"
              className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-xs hover:bg-primary/90 transition-colors shadow-xs"
            >
              Start Onboarding
            </Link>
          </div>
        </div>
      </section>

      {/* 3. VALUE PROPOSITIONS FOR PHYSICIANS */}
      <section className="w-full py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Practitioner Benefits</span>
          <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface mt-2">
            Why Leading Specialists Choose CuraLink
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-3 leading-relaxed">
            We take care of scheduling, automated appointment confirmations, and secure record storage so you can focus 100% on patient care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Flexible Scheduling Engine</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Define your recurring consultation hours, choose your visit durations (15 to 60 mins), and block out time-off or holidays in seconds.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Zero Double-Bookings</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Our real-time booking system protects your calendar by preventing overlapping appointments, keeping your daily practice completely organized.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Digital Record Vault</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Review diagnostic lab results and past patient imaging securely before consultations. Upload signed digital prescriptions directly to the patient’s vault.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Guaranteed Fee Payments</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Set your own private consultation fees. All bookings are protected by a 15-minute reservation hold and automated payout reconciliation.
            </p>
          </div>
        </div>
      </section>

      {/* 4. CREDENTIALING JOURNEY (4 STEPS) */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-surface-container-lowest border-y border-surface-container-highest/60">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Onboarding Roadmap</span>
            <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface mt-1">
              From Application to First Consultation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-3 shadow-xs">
              <span className="font-headline font-black text-2xl text-primary">01</span>
              <h4 className="font-headline font-bold text-sm text-on-surface">Doctor Sign-Up</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">Create your practitioner profile with full name, medical specialty, and practice contact details.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-3 shadow-xs">
              <span className="font-headline font-black text-2xl text-secondary">02</span>
              <h4 className="font-headline font-bold text-sm text-on-surface">License Submission</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">Provide your national medical license number (PMDC / Medical Board) and upload credential proof.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-3 shadow-xs">
              <span className="font-headline font-black text-2xl text-emerald-600 dark:text-emerald-400">03</span>
              <h4 className="font-headline font-bold text-sm text-on-surface">Admin Validation</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">Our clinical compliance desk verifies your license against official registries within 24 to 48 hours.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-3 shadow-xs">
              <span className="font-headline font-black text-2xl text-primary">04</span>
              <h4 className="font-headline font-bold text-sm text-on-surface">Go Live &amp; Consult</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">Configure your consultation fee, activate recurring weekly hours, and welcome scheduled patients.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRACTITIONER CLOSING CTA */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto flex flex-col items-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5 shadow-xs">
          <Stethoscope className="w-7 h-7" />
        </div>
        <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface max-w-lg">
          Ready to Modernize Your Clinical Practice?
        </h2>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-3 max-w-lg leading-relaxed">
          Join hundreds of physicians providing verified, high-quality care to patients nationwide with full schedule autonomy.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            to="/register?role=doctor"
            className="px-8 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-primary/20"
          >
            <Zap className="w-4 h-4" />
            <span>Apply for Credentialing Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default JoinAsDoctorPage;
