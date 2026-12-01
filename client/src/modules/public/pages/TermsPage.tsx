import React from 'react';
import {
  FileText,
  AlertTriangle,
  Calendar,
  Stethoscope,
  ShieldAlert,
  CheckCircle,
} from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. HERO HEADER */}
      <section className="w-full pt-12 pb-10 px-4 sm:px-6 lg:px-8 border-b border-surface-container-highest/60 bg-gradient-to-b from-surface-container-lowest to-background">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/10 border border-secondary/20 text-xs text-secondary font-semibold mb-4">
            <FileText className="w-4 h-4" />
            <span>Telehealth Agreement &amp; Terms of Service</span>
          </div>

          <h1 className="font-headline font-extrabold text-3xl sm:text-5xl text-on-surface tracking-tight">
            Terms of Service &amp; Clinical Consent
          </h1>

          <p className="mt-4 text-xs sm:text-sm text-on-surface-variant max-w-2xl leading-relaxed">
            Effective Date: November 2026. Please review these terms carefully before booking consultations or offering medical services on the CuraLink Healthcare Network.
          </p>
        </div>
      </section>

      {/* 2. EMERGENCY MEDICAL DISCLAIMER BOX */}
      <section className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="p-5 rounded-2xl bg-error-container/30 border border-error/20 flex items-start gap-3.5">
          <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" />
          <div className="text-xs text-on-surface leading-relaxed">
            <strong className="text-error font-bold">Important Emergency Disclaimer:</strong> CuraLink is a scheduled digital telehealth platform and does NOT provide emergency medical intervention. If you believe you are experiencing a life-threatening medical event, call <strong>1122</strong>, <strong>911</strong>, or visit the nearest emergency facility immediately.
          </div>
        </div>
      </section>

      {/* 3. DETAILED TERMS CLAUSES */}
      <section className="w-full py-8 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="p-8 sm:p-10 rounded-2xl bg-surface-container-lowest border border-surface-container-highest shadow-xs flex flex-col gap-8 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          <div>
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" />
              <span>1. Informed Consent for Telehealth Services</span>
            </h2>
            <p>
              By scheduling an online consultation on CuraLink, you acknowledge and consent to the following:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li>Telehealth involves the delivery of healthcare services using audio, video, and electronic communications.</li>
              <li>While digital consultations offer significant convenience, they do not replace physical in-person clinical examinations when deemed necessary by your attending physician.</li>
              <li>Your physician retains sole clinical discretion to determine whether a virtual consultation is appropriate for your condition or if an in-person emergency referral is required.</li>
            </ul>
          </div>

          <div className="border-t border-surface-container-highest/60 pt-6">
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <span>2. Appointment Scheduling, 15-Minute Holds &amp; Cancellation</span>
            </h2>
            <p>
              To prevent double-booking and maintain fair scheduling for all patients:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li><strong>Temporary Reservation Holds:</strong> When an available slot is selected, our system reserves the slot under a 15-minute temporary hold. If confirmation is not completed within 15 minutes, the hold expires automatically.</li>
              <li><strong>Patient Cancellations:</strong> Patients may cancel pending or confirmed appointments up to 2 hours prior to the scheduled consultation time.</li>
              <li><strong>Practitioner Schedule Overrides:</strong> Doctors may set custom date overrides or emergency blocks. In the event of an unavoidable doctor cancellation, affected patients are notified immediately and offered priority rescheduling.</li>
            </ul>
          </div>

          <div className="border-t border-surface-container-highest/60 pt-6">
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-primary" />
              <span>3. User Obligations &amp; Security Standards</span>
            </h2>
            <p>
              Users of the platform agree to:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li>Provide accurate personal, medical, and allergy information during intake.</li>
              <li>Maintain the confidentiality of account credentials and notify support immediately of any unauthorized access.</li>
              <li>Never attempt to upload malicious executables, spoof identity, bypass role-based access gates, or access other users’ medical files.</li>
            </ul>
          </div>

          <div className="border-t border-surface-container-highest/60 pt-6">
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              <span>4. Practitioner Independent Practice</span>
            </h2>
            <p>
              Medical practitioners listed on CuraLink are independent, board-certified healthcare professionals. CuraLink provides technology infrastructure, verified directory search, and secure communication channels; CuraLink does not practice medicine or interfere with the clinical diagnoses rendered by verified physicians.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsPage;
