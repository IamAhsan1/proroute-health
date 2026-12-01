import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileBadge,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { DoctorProfile } from '../../../services/doctor.service';

interface DoctorOnboardingGuideProps {
  profile?: DoctorProfile | null;
  hasScheduleConfigured?: boolean;
  onOpenModal?: () => void;
}

export const DoctorOnboardingGuide: React.FC<DoctorOnboardingGuideProps> = ({
  profile,
  onOpenModal,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  // Determine completion of each milestone
  const hasProfileBasics = Boolean(profile?.name && profile?.specialtyId && profile?.bio && profile.bio.length >= 10);
  const hasLicensure = Boolean(profile?.licenseNumber && profile?.credentialDocumentUrl);
  const isApproved = profile?.verificationStatus === 'APPROVED';
  const isPending = profile?.verificationStatus === 'PENDING' && hasLicensure;

  // Doctor Actionable Submission: 2 primary milestones (Identity + Licensure)
  const submittedStepsCount = [hasProfileBasics, hasLicensure].filter(Boolean).length;
  const progressPercent = isApproved
    ? 100
    : submittedStepsCount === 2
    ? 100
    : submittedStepsCount === 1
    ? 50
    : 0;

  // If already completely approved, don't overwhelm the doctor with setup prompts
  if (isApproved) {
    return null;
  }

  return (
    <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-surface-container via-surface-container to-primary/5 shadow-lg overflow-hidden transition-all duration-300">
      {/* Top Banner Header */}
      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-inner">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Practitioner Verification Setup
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold border border-primary/20">
                {progressPercent === 100 ? '100% Submitted (Under Review)' : `${progressPercent}% Completed`}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-headline font-bold text-on-surface mt-0.5">
              Submit Your Medical Credentials for Administrative Review
            </h2>
            <p className="text-xs text-on-surface-variant max-w-2xl mt-0.5 leading-relaxed">
              Complete your practitioner bio and upload your official PMDC license certificate to activate your profile in the public patient directory.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {onOpenModal && (
            <button
              type="button"
              onClick={onOpenModal}
              className="text-xs px-3.5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-bold shadow-sm shadow-primary/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{progressPercent === 100 ? 'View Application' : 'Complete Credentials'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl text-outline hover:text-on-surface hover:bg-surface-container-highest transition-colors cursor-pointer"
            aria-label={isExpanded ? 'Collapse onboarding guide' : 'Expand onboarding guide'}
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-surface-container-highest/60 h-1.5 overflow-hidden">
        <div
          className="bg-primary h-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Collapsible Steps Cards (Synchronized with 3-Step Wizard) */}
      {isExpanded && (
        <div className="p-5 sm:p-6 pt-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-surface-container-low/40">
          {/* Step 1: Personal & Specialty Profile */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
              hasProfileBasics
                ? 'bg-emerald-500/5 border-emerald-500/20'
                : 'bg-surface-container border-surface-container-highest hover:border-primary/40'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-outline flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-primary" /> Step 1
                </span>
                {hasProfileBasics ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Done
                  </span>
                ) : (
                  <span className="text-amber-500 font-bold text-xs flex items-center gap-1">
                    <Circle className="w-4 h-4" /> Required
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-on-surface">Clinical Specialty &amp; Bio</h3>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Add your legal medical name, select your primary medical specialty, and introduce your clinical experience.
              </p>
            </div>

            {onOpenModal ? (
              <button
                type="button"
                onClick={onOpenModal}
                className={`mt-2 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  hasProfileBasics
                    ? 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
                    : 'bg-primary text-on-primary hover:bg-primary/90'
                }`}
              >
                <span>{hasProfileBasics ? 'Review Profile' : 'Complete Step 1'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to="/doctor/profile"
                className={`mt-2 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  hasProfileBasics
                    ? 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
                    : 'bg-primary text-on-primary hover:bg-primary/90'
                }`}
              >
                <span>{hasProfileBasics ? 'Review Profile' : 'Complete Step 1'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Step 2: Licensure & PDF Credentials */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
              hasLicensure
                ? 'bg-emerald-500/5 border-emerald-500/20'
                : 'bg-surface-container border-surface-container-highest hover:border-primary/40'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-outline flex items-center gap-1.5">
                  <FileBadge className="w-3.5 h-3.5 text-secondary" /> Step 2
                </span>
                {hasLicensure ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Uploaded
                  </span>
                ) : (
                  <span className="text-amber-500 font-bold text-xs flex items-center gap-1">
                    <Circle className="w-4 h-4" /> Required
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-on-surface">Upload PMDC License PDF</h3>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Provide your PMDC registration number and upload your official medical verification certificate (PDF).
              </p>
            </div>

            {onOpenModal ? (
              <button
                type="button"
                onClick={onOpenModal}
                className={`mt-2 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  hasLicensure
                    ? 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
                    : 'bg-primary text-on-primary hover:bg-primary/90'
                }`}
              >
                <span>{hasLicensure ? 'Edit Licensure' : 'Upload License'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to="/doctor/profile"
                className={`mt-2 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  hasLicensure
                    ? 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
                    : 'bg-primary text-on-primary hover:bg-primary/90'
                }`}
              >
                <span>{hasLicensure ? 'Edit Licensure' : 'Upload License'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Step 3: Review & Administrative Audit Status */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
              isApproved
                ? 'bg-emerald-500/5 border-emerald-500/20'
                : isPending
                ? 'bg-sky-500/5 border-sky-500/20'
                : 'bg-surface-container border-surface-container-highest'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-outline flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Step 3
                </span>
                {isApproved ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                ) : isPending ? (
                  <span className="text-sky-600 dark:text-sky-400 font-bold text-xs flex items-center gap-1">
                    <Clock className="w-4 h-4" /> In Review
                  </span>
                ) : (
                  <span className="text-outline font-bold text-xs flex items-center gap-1">
                    <Circle className="w-4 h-4" /> Pending Steps
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-on-surface">Administrative Approval</h3>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                {isApproved
                  ? 'Your medical license has been verified. You are currently visible in the public booking directory.'
                  : isPending
                  ? 'Our compliance team is auditing your credentials. Approval typically completes under 24 hours.'
                  : 'Once Steps 1 & 2 are completed and submitted, our compliance officers audit your application.'}
              </p>
            </div>

            {isApproved ? (
              <Link
                to="/doctors"
                className="mt-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View Public Card</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            ) : isPending ? (
              <button
                type="button"
                onClick={onOpenModal}
                className="mt-2 py-2 px-3 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>View Application Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="mt-2 py-2 px-3 rounded-xl bg-surface-container-high text-outline text-xs font-medium text-center">
                Unlocks after Steps 1 &amp; 2
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
