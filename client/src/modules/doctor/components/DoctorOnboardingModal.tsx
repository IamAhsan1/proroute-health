import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  FileBadge,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  UploadCloud,
  FileText,
  Loader2,
  Trash2,
  Check,
  ChevronRight,
  ShieldCheck,
  Circle,
} from 'lucide-react';
import { doctorService, DoctorProfile } from '../../../services/doctor.service';
import { specialtyService, Specialty } from '../../../services/specialty.service';
import { documentService } from '../../../services/document.service';

interface DoctorOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: DoctorProfile | null;
}

export const DoctorOnboardingModal: React.FC<DoctorOnboardingModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  const queryClient = useQueryClient();

  // Milestone completion
  const hasStep1Bio = Boolean(profile?.name && profile?.specialtyId && profile?.bio && profile.bio.length >= 10);
  const hasStep2License = Boolean(profile?.licenseNumber && profile?.credentialDocumentUrl);
  const isSubmitted = hasStep1Bio && hasStep2License;

  // Active step
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (!hasStep1Bio) setCurrentStep(1);
      else if (!hasStep2License) setCurrentStep(2);
      else setCurrentStep(3); // Review & Confirmation
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [isOpen]);

  // Query Specialties
  const { data: specialties = [] } = useQuery<Specialty[]>({
    queryKey: ['activeSpecialties'],
    queryFn: specialtyService.getActiveSpecialties,
    enabled: isOpen,
  });

  // Step 1 Form State
  const [name, setName] = useState(profile?.name || '');
  const [specialtyId, setSpecialtyId] = useState(profile?.specialtyId || '');
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(profile?.yearsOfExperience ?? 5);
  const [consultationFee, setConsultationFee] = useState<number>(profile?.consultationFee ? Number(profile?.consultationFee) : 2500);
  const [bio, setBio] = useState(profile?.bio || '');

  // Step 2 Form State
  const [licenseNumber, setLicenseNumber] = useState(profile?.licenseNumber || '');
  const [medicalBoard, setMedicalBoard] = useState(profile?.medicalBoard || 'Pakistan Medical & Dental Council (PMDC)');
  const [credentialDocumentUrl, setCredentialDocumentUrl] = useState(profile?.credentialDocumentUrl || '');
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [pdfUploadError, setPdfUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with profile
  useEffect(() => {
    if (profile) {
      if (profile.name) setName(profile.name);
      if (profile.specialtyId) setSpecialtyId(profile.specialtyId);
      if (profile.yearsOfExperience !== null && profile.yearsOfExperience !== undefined) setYearsOfExperience(profile.yearsOfExperience);
      if (profile.consultationFee !== null && profile.consultationFee !== undefined) setConsultationFee(Number(profile.consultationFee));
      if (profile.bio) setBio(profile.bio);
      if (profile.licenseNumber) setLicenseNumber(profile.licenseNumber);
      if (profile.medicalBoard) setMedicalBoard(profile.medicalBoard);
      if (profile.credentialDocumentUrl) setCredentialDocumentUrl(profile.credentialDocumentUrl);
    }
  }, [profile]);

  // Mutation
  const updateProfileMutation = useMutation({
    mutationFn: doctorService.updateMyDoctorProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDoctorProfile'] });
    },
  });

  // PDF Licensure Upload
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (file.type !== 'application/pdf') {
      setPdfUploadError('Only official PDF documents are accepted for PMDC / Board licensure.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPdfUploadError('File size exceeds the 5MB limit for credential documents.');
      return;
    }

    try {
      setPdfUploadError(null);
      setIsUploadingPdf(true);
      const doc = await documentService.uploadDocument(file, 'DOCTOR_CREDENTIAL', {
        title: 'PMDC Licensure PDF',
      });
      setCredentialDocumentUrl(doc.s3Key);
    } catch (err: any) {
      setPdfUploadError(err.response?.data?.error || err.message || 'Failed to upload PDF license');
    } finally {
      setIsUploadingPdf(false);
    }
  };

  // Step 1: Save Profile
  const handleStep1Save = async (autoAdvance = true) => {
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your full practitioner name.');
      return false;
    }
    if (!specialtyId) {
      setErrorMessage('Please select your primary medical specialty.');
      return false;
    }

    try {
      await updateProfileMutation.mutateAsync({
        name: name.trim(),
        specialtyId,
        yearsOfExperience: Number(yearsOfExperience),
        consultationFee: Number(consultationFee),
        bio: bio.trim(),
      });
      setSuccessMessage('Clinical profile saved successfully!');
      if (autoAdvance) {
        setTimeout(() => {
          setSuccessMessage(null);
          setCurrentStep(2);
        }, 350);
      }
      return true;
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || err.message || 'Failed to save clinical profile');
      return false;
    }
  };

  // Step 2: Save License & Complete Application
  const handleStep2Save = async (autoAdvance = true) => {
    setErrorMessage(null);

    if (!licenseNumber.trim()) {
      setErrorMessage('Please provide your PMDC or Medical Council registration number.');
      return false;
    }
    if (!credentialDocumentUrl.trim()) {
      setErrorMessage('Please upload your official PMDC license certificate (PDF).');
      return false;
    }

    try {
      await updateProfileMutation.mutateAsync({
        licenseNumber: licenseNumber.trim(),
        medicalBoard: medicalBoard.trim(),
        credentialDocumentUrl: credentialDocumentUrl.trim(),
      });
      setSuccessMessage('Medical credentials saved and submitted for audit!');
      if (autoAdvance) {
        setTimeout(() => {
          setSuccessMessage(null);
          setCurrentStep(3);
        }, 350);
      }
      return true;
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || err.message || 'Failed to save license credentials');
      return false;
    }
  };

  if (!isOpen) return null;

  // Doctor Actionable Completion: 2 Steps (50% each)
  const completedStepsCount = [hasStep1Bio, hasStep2License].filter(Boolean).length;
  const doctorCompletionPercent = completedStepsCount === 2 ? 100 : completedStepsCount === 1 ? 50 : 0;

  const stepsConfig = [
    { num: 1, label: '1. Identity & Specialty', done: hasStep1Bio },
    { num: 2, label: '2. PMDC License & PDF', done: hasStep2License },
    { num: 3, label: '3. Review & Status', done: isSubmitted },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-surface rounded-3xl border border-surface-container-highest shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-surface-container-highest/60 flex items-center justify-between bg-surface-container/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-headline font-bold text-on-surface">
                  Doctor Verification Setup
                </h2>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold border border-primary/20">
                  {doctorCompletionPercent}% Completed
                </span>
              </div>
              <p className="text-xs text-on-surface-variant">
                Submit your practitioner credentials for administrative review
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            title="Close for now"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Navigation Tabs (Always Clickable) */}
        <div className="px-5 py-3 bg-surface-container border-b border-surface-container-highest/40 flex items-center justify-between gap-1 sm:gap-2">
          {stepsConfig.map((s) => {
            const isCurrent = currentStep === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setCurrentStep(s.num);
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-primary text-on-primary shadow-sm shadow-primary/20'
                    : s.done
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                    : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isCurrent
                      ? 'bg-white text-primary'
                      : s.done
                      ? 'bg-emerald-500 text-white'
                      : 'bg-surface-container-highest text-on-surface-variant'
                  }`}
                >
                  {s.done ? <Check className="w-2.5 h-2.5" /> : s.num}
                </div>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Alert Messages */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Body Container */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* STEP 1: Basic Clinical Bio */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container-highest/60">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-on-surface">Step 1: Clinical Identity & Specialty</h3>
                </div>
                {hasStep1Bio ? (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                  </span>
                ) : (
                  <span className="text-xs text-amber-500 font-semibold">Required</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Full Practitioner Name <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Sarah Jenkins, MD"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Primary Specialty <span className="text-error">*</span>
                  </label>
                  <select
                    value={specialtyId}
                    onChange={(e) => setSpecialtyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                    required
                  >
                    <option value="">Select Medical Specialty</option>
                    {specialties.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Years of Clinical Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Consultation Fee (PKR)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(Number(e.target.value))}
                  placeholder="e.g. 2500"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Professional Bio & Clinical Focus
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Briefly describe your clinical focus, treatments offered, and patient care philosophy..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="pt-4 border-t border-surface-container-highest/60 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="text-xs px-3.5 py-2 text-on-surface-variant hover:text-on-surface font-medium flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Skip to Step 2</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep1Save(false)}
                    disabled={updateProfileMutation.isPending}
                    className="text-xs px-4 py-2.5 rounded-xl border border-surface-container-highest hover:bg-surface-container-high text-on-surface font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep1Save(true)}
                    disabled={updateProfileMutation.isPending}
                    className="text-xs px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-bold shadow-md shadow-primary/20 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    {updateProfileMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <span>Save & Next Step</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Medical Licensure & Document Upload */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container-highest/60">
                <div className="flex items-center gap-2">
                  <FileBadge className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold text-on-surface">Step 2: PMDC Licensure & Verification PDF</h3>
                </div>
                {hasStep2License ? (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Review
                  </span>
                ) : (
                  <span className="text-xs text-amber-500 font-semibold">License Required</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Medical License Number (e.g., PMDC #) <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="e.g. 12345-P"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Licensing Medical Board / Council
                </label>
                <input
                  type="text"
                  value={medicalBoard}
                  onChange={(e) => setMedicalBoard(e.target.value)}
                  placeholder="Pakistan Medical & Dental Council (PMDC)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-container-highest bg-surface-container text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Upload PDF Section */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Official License Certificate (PDF Only, Max 5MB) <span className="text-error">*</span>
                </label>

                {credentialDocumentUrl ? (
                  <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-on-surface">PMDC License Document Uploaded</p>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 truncate max-w-xs">{credentialDocumentUrl}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCredentialDocumentUrl('')}
                      className="p-1.5 rounded-lg text-error hover:bg-error/10 transition-colors cursor-pointer"
                      title="Remove and replace file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="p-6 rounded-2xl border-2 border-dashed border-surface-container-highest hover:border-primary/50 bg-surface-container/60 hover:bg-primary/5 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      onChange={handlePdfUpload}
                      className="hidden"
                    />
                    {isUploadingPdf ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        <span className="text-xs font-semibold text-on-surface">Uploading to secure private medical vault...</span>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-8 h-8 text-primary mb-2" />
                        <p className="text-xs font-bold text-on-surface">Click to select and upload your PMDC License PDF</p>
                        <p className="text-[11px] text-on-surface-variant mt-1">Official certificate required for administration approval</p>
                      </>
                    )}
                  </div>
                )}
                {pdfUploadError && (
                  <p className="text-[11px] text-error mt-1.5 font-medium">{pdfUploadError}</p>
                )}
              </div>

              <div className="pt-4 border-t border-surface-container-highest/60 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs px-3.5 py-2 text-on-surface-variant hover:text-on-surface font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Step 1</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep2Save(false)}
                    disabled={updateProfileMutation.isPending || isUploadingPdf}
                    className="text-xs px-4 py-2.5 rounded-xl border border-surface-container-highest hover:bg-surface-container-high text-on-surface font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep2Save(true)}
                    disabled={updateProfileMutation.isPending || isUploadingPdf}
                    className="text-xs px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary font-bold shadow-md shadow-primary/20 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    {updateProfileMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <span>Save & Review</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Review & Submission Status */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <div className="text-center pb-2">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto mb-2">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-headline font-bold text-on-surface">
                  Credential Verification Status
                </h3>
                <p className="text-xs text-on-surface-variant max-w-md mx-auto mt-0.5">
                  Review your submitted medical credentials. Once audited by our compliance board, your profile will be activated.
                </p>
              </div>

              {/* Milestones Status Checklist Cards */}
              <div className="space-y-2.5">
                {/* Milestone 1 */}
                <div
                  onClick={() => setCurrentStep(1)}
                  className="p-3.5 rounded-2xl border border-surface-container-highest bg-surface-container flex items-center justify-between hover:border-primary/40 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        hasStep1Bio ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'
                      }`}
                    >
                      {hasStep1Bio ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">Step 1: Clinical Identity & Specialty</p>
                      <p className="text-[11px] text-on-surface-variant">
                        {hasStep1Bio ? `${profile?.name || name} • ${specialties.find(s => s.id === specialtyId)?.name || 'Specialty selected'}` : 'Missing practitioner name or specialty'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-primary font-semibold flex items-center gap-0.5">
                    {hasStep1Bio ? 'Edit' : 'Fill'} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Milestone 2 */}
                <div
                  onClick={() => setCurrentStep(2)}
                  className="p-3.5 rounded-2xl border border-surface-container-highest bg-surface-container flex items-center justify-between hover:border-primary/40 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        hasStep2License ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'
                      }`}
                    >
                      {hasStep2License ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">Step 2: Medical Licensure & PDF Certificate</p>
                      <p className="text-[11px] text-on-surface-variant">
                        {hasStep2License
                          ? `PMDC #${licenseNumber} • Official PDF Uploaded`
                          : !licenseNumber
                          ? 'Missing PMDC license number'
                          : 'Missing official PMDC PDF upload'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-primary font-semibold flex items-center gap-0.5">
                    {hasStep2License ? 'Edit' : 'Upload'} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Status Banner */}
              <div className="pt-2">
                {isSubmitted ? (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-on-surface">Application 100% Submitted!</p>
                        <p className="text-[11px] text-on-surface-variant">
                          Your credentials are currently awaiting administrative review (ETA: &lt; 24 hrs).
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 cursor-pointer transition-colors shadow-sm"
                    >
                      Go to Dashboard
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-on-surface">Application Incomplete ({doctorCompletionPercent}%)</p>
                        <p className="text-[11px] text-on-surface-variant">
                          Both Step 1 and Step 2 are required for administrative approval.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl border border-surface-container-highest bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold text-xs shrink-0 cursor-pointer transition-colors"
                    >
                      Finish Later
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
