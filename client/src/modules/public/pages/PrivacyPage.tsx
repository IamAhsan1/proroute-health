import React from 'react';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  FileText,
  Server,
  UserCheck,
  Clock,
  AlertCircle,
} from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. HERO HEADER */}
      <section className="w-full pt-12 pb-10 px-4 sm:px-6 lg:px-8 border-b border-surface-container-highest/60 bg-gradient-to-b from-surface-container-lowest to-background">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-semibold mb-4">
            <Lock className="w-4 h-4" />
            <span>Healthcare Confidentiality &amp; PHI Protection</span>
          </div>

          <h1 className="font-headline font-extrabold text-3xl sm:text-5xl text-on-surface tracking-tight">
            Privacy Policy &amp; Data Security
          </h1>

          <p className="mt-4 text-xs sm:text-sm text-on-surface-variant max-w-2xl leading-relaxed">
            Last Updated: November 2026. At CuraLink, safeguarding your sensitive medical data is not just a policy—it is the foundation of our engineering architecture.
          </p>
        </div>
      </section>

      {/* 2. CORE PRIVACY COMMITMENTS (GRID) */}
      <section className="w-full py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-surface-container-highest flex flex-col gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="font-headline font-bold text-sm text-on-surface">Zero Data Selling</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              We never sell, rent, or monetize patient medical history, prescriptions, or contact details to third-party advertisers or insurance brokers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-surface-container-highest flex flex-col gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="font-headline font-bold text-sm text-on-surface">Encrypted Cloud Storage</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              All lab reports and medical imagery are encrypted at rest with AES-256 and stored in private cloud buckets accessible only via authenticated signed URLs.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface-container-lowest border border-surface-container-highest flex flex-col gap-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-tertiary/10 text-tertiary flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="font-headline font-bold text-sm text-on-surface">Zero-Trust Authorization</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Every document request verifies patient and doctor identity through server-side IDOR checks before access is permitted.
            </p>
          </div>
        </div>

        {/* 3. DETAILED PRIVACY CLAUSES */}
        <div className="p-8 sm:p-10 rounded-2xl bg-surface-container-lowest border border-surface-container-highest shadow-xs flex flex-col gap-8 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          <div>
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              <span>1. Information We Collect</span>
            </h2>
            <p>
              When you use CuraLink, we collect and store only the minimal necessary information required to facilitate safe clinical telehealth consultations:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li><strong>Patient Identity:</strong> Name, verified email address, contact phone number, date of birth, and gender.</li>
              <li><strong>Clinical Intake Data:</strong> Allergy disclosures, emergency contact info, and patient-provided symptoms.</li>
              <li><strong>Practitioner Credentials:</strong> Medical license numbers, degree documentation, board affiliations, and schedule rules.</li>
              <li><strong>Uploaded Medical Records:</strong> Diagnostic lab results, imaging files, and digital prescriptions shared during appointments.</li>
            </ul>
          </div>

          <div className="border-t border-surface-container-highest/60 pt-6">
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span>2. How Your Health Records Are Protected</span>
            </h2>
            <p>
              Medical documents uploaded to CuraLink are never stored in public web directories. Our storage architecture enforces the following protections:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li><strong>Signed URLs with 15-Minute Expiration:</strong> Document download links expire automatically after 900 seconds.</li>
              <li><strong>Strict BOLA / IDOR Verification:</strong> The server checks that the requesting user is either the patient, the attending doctor, or an authorized compliance administrator.</li>
              <li><strong>Argon2id &amp; Token Encryption:</strong> Passwords are protected using memory-hard Argon2id hashing, and authentication utilizes HttpOnly, SameSite=Strict cookies.</li>
            </ul>
          </div>

          <div className="border-t border-surface-container-highest/60 pt-6">
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <span>3. Data Retention &amp; Clinical Audit Compliance</span>
            </h2>
            <p>
              Under medical governance standards, completed consultation records and medical documents are preserved with restricted deletion policies (<code className="px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-[11px]">onDelete: Restrict</code>) to ensure audit compliance. Inactive accounts can be suspended or deactivated upon request.
            </p>
          </div>

          <div className="border-t border-surface-container-highest/60 pt-6">
            <h2 className="font-headline font-bold text-lg text-on-surface mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              <span>4. Your Rights as a Patient</span>
            </h2>
            <p>
              You maintain complete ownership of your medical data. You have the right to inspect your appointment history, view audit logs of state transitions, download your clinical documents at any time from your Patient Health Vault, and revoke active sessions globally with a single click.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPage;
