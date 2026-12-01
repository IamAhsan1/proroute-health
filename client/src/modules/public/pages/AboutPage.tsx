import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Stethoscope,
  Lock,
  HeartPulse,
  Award,
  CheckCircle2,
  Building2,
  ArrowRight,
  BadgeCheck,
  Star,
} from 'lucide-react';
import { CLINICAL_DOCTOR_ASSETS } from '../../../data/clinicalAssets';

export const AboutPage: React.FC = () => {
  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. HERO SECTION WITH RICH MEDICAL AESTHETICS */}
      <section className="relative w-full pt-12 pb-16 lg:pt-20 lg:pb-28 px-4 sm:px-6 lg:px-8 border-b border-surface-container-highest/60 bg-gradient-to-b from-surface-container-lowest via-background to-background relative overflow-hidden">
        <div className="absolute top-0 right-1/4 -mr-20 -mt-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center flex flex-col items-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-6">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Healthcare Integrity &amp; Clinical Governance</span>
          </div>

          <h1 className="font-headline font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight text-on-surface max-w-3xl leading-tight">
            Connecting Patients with Verified Doctors through <span className="text-primary">Clinical Trust</span>.
          </h1>

          <p className="mt-6 text-sm sm:text-base text-on-surface-variant max-w-2xl leading-relaxed">
            CuraLink was engineered from the ground up to eliminate the critical flaws of digital healthcare: unverified doctor credentials, scheduling race collisions, and unencrypted health record exposure.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/doctors"
              className="px-7 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-primary/20"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Browse Verified Specialists</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register?role=doctor"
              className="px-7 py-3.5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-surface-container-highest text-on-surface font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all"
            >
              <Award className="w-4 h-4 text-primary" />
              <span>Apply for Doctor Credentialing</span>
            </Link>
          </div>

          {/* Quick Platform Metrics Banner */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-10 border-t border-surface-container-highest/60 w-full max-w-4xl">
            <div className="p-4 rounded-2xl bg-surface border border-surface-container-highest shadow-xs">
              <span className="font-headline font-extrabold text-2xl sm:text-3xl text-primary">2,400+</span>
              <p className="text-xs text-on-surface-variant mt-1">Verified Consultations</p>
            </div>
            <div className="p-4 rounded-2xl bg-surface border border-surface-container-highest shadow-xs">
              <span className="font-headline font-extrabold text-2xl sm:text-3xl text-emerald-600 dark:text-emerald-400">100%</span>
              <p className="text-xs text-on-surface-variant mt-1">PMDC Licensed</p>
            </div>
            <div className="p-4 rounded-2xl bg-surface border border-surface-container-highest shadow-xs">
              <span className="font-headline font-extrabold text-2xl sm:text-3xl text-secondary">0.00%</span>
              <p className="text-xs text-on-surface-variant mt-1">Double-Booking Rate</p>
            </div>
            <div className="p-4 rounded-2xl bg-surface border border-surface-container-highest shadow-xs">
              <span className="font-headline font-extrabold text-2xl sm:text-3xl text-amber-500">4.96 / 5</span>
              <p className="text-xs text-on-surface-variant mt-1">Patient Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CLINICAL ADVISORY BOARD & LEADERSHIP SPECIALISTS */}
      <section className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Clinical Governance</span>
          <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface mt-2">
            Physician Leadership &amp; Advisory Council
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-3 leading-relaxed">
            Our clinical guidelines, telehealth safety protocols, and onboarding verifications are guided by experienced department chiefs and medical faculty.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CLINICAL_DOCTOR_ASSETS.map((lead) => (
            <div
              key={lead.id}
              className="p-6 rounded-3xl bg-surface border border-surface-container-highest/80 hover:border-primary/50 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center gap-4 group"
            >
              <div className="relative">
                <img
                  src={lead.avatarUrl}
                  alt={lead.name}
                  className="w-24 h-24 rounded-2xl object-cover border border-surface-container-highest shadow-md group-hover:scale-105 transition-transform"
                />
                <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-surface shadow-xs">
                  <BadgeCheck className="w-5 h-5 text-primary fill-primary/10" />
                </span>
              </div>

              <div>
                <h3 className="font-headline font-bold text-base text-on-surface group-hover:text-primary transition-colors">
                  {lead.name}
                </h3>
                <span className="text-xs text-primary font-medium block mt-0.5">
                  {lead.specialty}
                </span>
                <p className="text-[11px] text-outline mt-1">{lead.hospital}</p>
              </div>

              <div className="mt-auto pt-3 border-t border-surface-container-highest/60 w-full flex items-center justify-between text-xs text-on-surface-variant">
                <span className="text-[11px] font-mono">{lead.experience}</span>
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{lead.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. OUR 4 ARCHITECTURAL PILLARS */}
      <section className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-surface-container-highest/60">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Core Architectural Values</span>
          <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface mt-2">
            Built for Clinical Safety and Data Protection
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-3 leading-relaxed">
            Every layer in CuraLink is governed by healthcare security protocols, IDOR defense, and zero-trust verification.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Pillar 1 */}
          <div className="p-7 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">100% Verified Practitioners</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Every doctor undergoes strict background validation, license verification with national medical boards (PMDC), and administrative review before appearing in search.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="p-7 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Concurrency-Safe Booking</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Guaranteed appointment times. Our real-time scheduling engine ensures each confirmed slot is exclusively reserved for you with zero double-booking conflicts.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="p-7 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Zero-Trust Record Enclave</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Bank-grade privacy for your health data. Medical reports, prescriptions, and consultation notes are strictly confidential and only accessible by you and your doctor.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="p-7 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="font-headline font-bold text-base text-on-surface">Clinical Governance</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Strict platform safety standards. Dedicated administrative oversight and continuous credential audits ensure only verified healthcare practitioners serve you.
            </p>
          </div>
        </div>
      </section>

      {/* 4. HOW PRACTITIONERS ARE VETTED */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-surface-container-lowest border-y border-surface-container-highest/60">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Credentialing Pipeline</span>
            <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface">
              How We Verify Medical Specialists
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Unlike open unmoderated platforms that allow unverified signups, every medical practitioner on CuraLink must successfully complete our rigorous 3-stage validation process:
            </p>

            <div className="flex flex-col gap-3.5 mt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface border border-surface-container-highest/80 shadow-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-xs text-on-surface leading-relaxed">
                  <strong>Medical Board Cross-Check:</strong> We verify the doctor’s official license number against national medical registries (PMDC, State Medical Boards).
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface border border-surface-container-highest/80 shadow-xs">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="text-xs text-on-surface leading-relaxed">
                  <strong>Credential &amp; Degree Audit:</strong> Specialized certifications, hospital appointments, and experience years are manually audited by our clinical desk.
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-surface border border-surface-container-highest/80 shadow-xs">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <div className="text-xs text-on-surface leading-relaxed">
                  <strong>Active Practice Verification:</strong> Telehealth availability schedules and consultation policies are validated before public directory activation.
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-6 p-8 rounded-3xl bg-surface border border-surface-container-highest shadow-xl flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-headline font-bold text-base text-on-surface">CuraLink Clinical Quality Standard</h4>
                <p className="text-xs text-on-surface-variant">Continuous compliance and clinical audit assurance</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-surface-container-highest/60 pt-5">
              <div className="p-3.5 rounded-2xl bg-surface-container-high/30">
                <span className="font-headline font-extrabold text-2xl sm:text-3xl text-primary">100%</span>
                <p className="text-[11px] text-on-surface-variant mt-1 font-medium">Board-Verified Doctors</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-container-high/30">
                <span className="font-headline font-extrabold text-2xl sm:text-3xl text-secondary">0.00%</span>
                <p className="text-[11px] text-on-surface-variant mt-1 font-medium">Double-Booking Rate</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-container-high/30">
                <span className="font-headline font-extrabold text-2xl sm:text-3xl text-emerald-600 dark:text-emerald-400">256-bit</span>
                <p className="text-[11px] text-on-surface-variant mt-1 font-medium">Encrypted Records</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-container-high/30">
                <span className="font-headline font-extrabold text-2xl sm:text-3xl text-primary">24/7</span>
                <p className="text-[11px] text-on-surface-variant mt-1 font-medium">Slot Availability</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CLOSING CTA */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center flex flex-col items-center">
        <h2 className="font-headline font-bold text-2xl sm:text-4xl text-on-surface max-w-xl">
          Ready to Experience Dependable Telehealth?
        </h2>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-3 max-w-lg leading-relaxed">
          Join thousands of patients who book verified appointments with top specialists in minutes.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            to="/doctors"
            className="px-8 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-primary/20"
          >
            <Stethoscope className="w-4 h-4" />
            <span>Find a Specialist Now</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
