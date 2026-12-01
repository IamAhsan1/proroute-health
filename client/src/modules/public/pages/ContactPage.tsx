import React, { useState } from 'react';
import {
  Mail,
  Clock,
  Send,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  Building,
  ChevronDown,
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'PATIENT_SUPPORT',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate instantaneous contact dispatch
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  const FAQS = [
    {
      q: 'How does the 15-minute slot lock work during booking?',
      a: 'When you select an available appointment slot, CuraLink reserves it with row-level database serialization. You have 15 minutes to review details and finalize intake without worrying about someone else taking the slot.',
    },
    {
      q: 'How are medical doctor licenses verified?',
      a: 'Our clinical compliance desk validates every practitioner’s license number directly with official regulatory bodies (such as PMDC and State Medical Boards) alongside their medical degrees before granting public directory listing.',
    },
    {
      q: 'Are my uploaded medical lab reports and consultation notes private?',
      a: 'Yes. All clinical documents and patient records are stored in private encrypted storage with strict IDOR controls and short-lived signed URLs. Only you and your authorized consulting physician can view them.',
    },
    {
      q: 'Can I reschedule or cancel my appointment?',
      a: 'Appointments can be rescheduled or cancelled directly from your patient dashboard up to 2 hours prior to the scheduled consultation time.',
    },
  ];

  return (
    <div className="w-full flex flex-col bg-background text-on-surface overflow-hidden">
      {/* 1. CLINICAL EMERGENCY DISCLAIMER BANNER */}
      <div className="w-full bg-error-container/40 border-b border-error/20 py-3.5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-2.5 text-xs text-on-error-container font-medium text-center">
          <AlertTriangle className="w-4 h-4 text-error shrink-0" />
          <span>
            <strong>Emergency Notice:</strong> CuraLink is an outpatient telehealth platform and does not provide emergency medical interventions. If you are experiencing chest pain, difficulty breathing, or acute physical trauma, immediately call <strong>1122</strong> or your nearest hospital ER.
          </span>
        </div>
      </div>

      {/* 2. HERO HEADER WITH RADIANT AMBIENT GLOW */}
      <section className="relative w-full pt-12 pb-12 lg:pt-20 lg:pb-16 px-4 sm:px-6 lg:px-8 text-center max-w-4xl mx-auto overflow-hidden">
        <div className="absolute top-0 right-1/4 -mr-20 -mt-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-semibold mb-5">
            <Mail className="w-3.5 h-3.5" />
            <span>Dedicated Care &amp; Physician Operations Desk</span>
          </div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-5xl lg:text-6xl text-on-surface tracking-tight leading-tight">
            We’re Here to <span className="text-primary">Assist You</span>.
          </h1>
          <p className="mt-4 text-xs sm:text-base text-on-surface-variant max-w-xl mx-auto leading-relaxed">
            Have questions about an appointment reservation, need help accessing your private clinical records, or inquiring about doctor credentialing? Connect with our team.
          </p>
        </div>
      </section>

      {/* 3. CONTACT FORM & DIRECT INFO GRID */}
      <section className="w-full pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Info Cards (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline font-bold text-base text-on-surface">
                  Clinical &amp; Patient Care
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                  For questions regarding doctor selection, slot hold confirmations, or medical record vault access.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-primary pt-2 border-t border-surface-container-highest/60">
                <Mail className="w-4 h-4 shrink-0" />
                <a href="mailto:care@CuraLink.health" className="hover:underline">care@CuraLink.health</a>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline font-bold text-base text-on-surface">
                  Doctor Credentialing Desk
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                  For practitioners applying for PMDC registry verification, schedule engine assistance, or payout inquiries.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-secondary pt-2 border-t border-surface-container-highest/60">
                <Mail className="w-4 h-4 shrink-0" />
                <a href="mailto:doctors@CuraLink.health" className="hover:underline">doctors@CuraLink.health</a>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-surface border border-surface-container-highest flex flex-col gap-4 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-headline font-bold text-base text-on-surface">Operational Coverage</h3>
              <div className="text-xs text-on-surface-variant space-y-2 pt-1 border-t border-surface-container-highest/60">
                <div className="flex justify-between items-center">
                  <span>Telehealth Scheduling Engine:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[11px]">24 / 7 Active</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Support Specialist Desk:</span>
                  <span className="font-semibold text-on-surface">Mon – Sat (8:00 AM – 10:00 PM)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Urgent Triage Inquiries:</span>
                  <span className="font-semibold text-primary">Within 15 minutes</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-9 rounded-3xl bg-surface border border-surface-container-highest shadow-xl">
              {submitted ? (
                <div className="py-12 flex flex-col items-center text-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-headline font-bold text-2xl text-on-surface">
                    Inquiry Submitted Successfully
                  </h3>
                  <p className="text-xs sm:text-sm text-on-surface-variant max-w-md leading-relaxed">
                    Thank you for reaching out. A CuraLink clinical coordinator has received your message and will review it and reply to <strong>{formData.email}</strong> shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', category: 'PATIENT_SUPPORT', subject: '', message: '' });
                    }}
                    className="mt-4 px-6 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-surface-container-highest text-xs font-semibold text-on-surface transition-all"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div>
                    <h3 className="font-headline font-bold text-xl text-on-surface">
                      Send Us a Message
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                      Please enter your contact details and a brief description of your inquiry.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Salman Ali / Sarah Khan"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-surface-container-highest text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-surface-container-highest text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1.5">
                        Inquiry Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-surface-container-highest text-xs text-on-surface focus:outline-none focus:border-primary transition-all"
                      >
                        <option value="PATIENT_SUPPORT">Patient Appointment Support</option>
                        <option value="DOCTOR_ONBOARDING">Doctor Verification &amp; Credentialing</option>
                        <option value="TECHNICAL_ISSUE">Technical or Account Issue</option>
                        <option value="BILLING_PAYMENT">Billing &amp; Payment Inquiry</option>
                        <option value="OTHER">General Partnership / Press</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1.5">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Brief summary of inquiry"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-surface-container-highest text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface mb-1.5">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Please provide details regarding your inquiry..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-surface-container-lowest border border-surface-container-highest text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary resize-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-on-primary font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-primary/20 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Submitting Inquiry...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. FREQUENTLY ASKED QUESTIONS ACCORDION */}
      <section className="w-full py-16 px-4 sm:px-6 lg:px-8 bg-surface-container-lowest border-t border-surface-container-highest/60">
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Help Center</span>
            <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-2">
              Instant answers to common questions about appointments, verification, and privacy.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl bg-surface border border-surface-container-highest overflow-hidden transition-all shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-headline font-bold text-sm text-on-surface hover:text-primary transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 text-outline ${
                        isOpen ? 'rotate-180 text-primary' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 text-xs text-on-surface-variant leading-relaxed border-t border-surface-container-highest/40 mt-1">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
