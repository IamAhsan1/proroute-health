import React from 'react';
import { PendingDoctor } from '../../../services/doctor.service';
import { documentService } from '../../../services/document.service';
import { UserAvatar } from '../../../components/UserAvatar';
import { Button, Badge } from '../../../components/ui';
import {
  X,
  Stethoscope,
  Award,
  Calendar,
  DollarSign,
  FileText,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Mail,
  Phone,
  Clock,
  Check,
  ShieldCheck,
  Info,
} from 'lucide-react';

interface DoctorApplicationDetailsModalProps {
  doctor: PendingDoctor;
  onClose: () => void;
  onApprove: (id: string) => void;
  isApproving: boolean;
  onStartReject: (doctor: PendingDoctor) => void;
  onSuspend?: (id: string) => void;
  onReactivate?: (id: string) => void;
}

export const DoctorApplicationDetailsModal: React.FC<DoctorApplicationDetailsModalProps> = ({
  doctor,
  onClose,
  onApprove,
  isApproving,
  onStartReject,
  onSuspend,
  onReactivate,
}) => {
  const doctorName = doctor.user?.name || (doctor as any).name || 'Dr. Practitioner';
  const doctorEmail = doctor.user?.email || (doctor as any).email || 'No email provided';
  const doctorPhone = doctor.phone || (doctor.user as any)?.patient?.phone || null;
  const isVerified = doctor.user?.isEmailVerified ?? (doctor as any).isEmailVerified ?? false;
  const doctorAvatarKey = doctor.user?.avatarUrl || doctor.avatarUrl || null;
  const doctorUserId = doctor.user?.id || doctor.userId || null;
  const isSuspended = (doctor.user?.status || doctor.status) === 'SUSPENDED';
  const isApproved = doctor.verificationStatus === 'APPROVED';

  const handleViewCredential = async () => {
    if (!doctor.credentialDocumentUrl) return;
    if (
      doctor.credentialDocumentUrl.startsWith('http://') ||
      doctor.credentialDocumentUrl.startsWith('https://')
    ) {
      window.open(doctor.credentialDocumentUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      const { downloadUrl } = await documentService.getDoctorCredentialUrl(doctor.id);
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Unable to open doctor credential PDF');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-details-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="min-h-full flex items-center justify-center p-3 sm:p-6 text-center">
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-surface-container border border-surface-container-highest rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl text-left flex flex-col gap-4 sm:gap-5 animate-in fade-in zoom-in-95 duration-200 my-6 sm:my-8 min-w-0 max-w-full"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-surface-container-highest min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 id="doctor-details-title" className="font-headline font-bold text-base text-on-surface truncate">
                  Doctor Licensure Application Details
                </h3>
                <p className="text-[11px] text-outline flex items-center gap-1.5 truncate">
                  <Clock className="w-3 h-3 shrink-0" />
                  Submitted on {new Date(doctor.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-outline hover:text-on-surface hover:bg-surface-container-highest active:scale-95 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40 shrink-0 ml-2"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Doctor Identity Profile Header Card */}
          <div className="p-4 rounded-xl bg-surface-container-high/60 border border-surface-container-highest/80 flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0 max-w-full overflow-hidden">
            <UserAvatar
              userId={doctorUserId}
              avatarKey={doctorAvatarKey}
              name={doctorName}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-primary/30 shrink-0 shadow-md"
              fallbackClassName="text-xl font-bold bg-primary/15 text-primary"
            />

            <div className="flex flex-col gap-1 min-w-0 flex-1 max-w-full">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-headline font-bold text-lg text-on-surface truncate">{doctorName}</h4>
                <Badge variant="secondary" className="gap-1 text-xs">
                  {doctor.verificationStatus}
                </Badge>
                {isSuspended && (
                  <Badge variant="destructive" className="gap-1 text-xs bg-rose-500/10 text-rose-600 border border-rose-500/20">
                    SUSPENDED
                  </Badge>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-on-surface-variant font-mono min-w-0">
                <span className="flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-outline shrink-0" />
                  <span className="truncate">{doctorEmail}</span>
                </span>
                {doctorPhone && (
                  <span className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-outline shrink-0" />
                    <span className="truncate">{doctorPhone}</span>
                  </span>
                )}
              </div>

              <div className="mt-1">
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-primary font-medium">
                    <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                    Email Address Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-error font-medium">
                    <AlertTriangle className="w-3.5 h-3.5 text-error shrink-0" />
                    Email Address Unverified
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Licensure & Clinical Credential Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0 max-w-full">
            {/* Specialty */}
            <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-highest/60 flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-medium text-outline uppercase tracking-wider flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-primary shrink-0" />
                Medical Specialty
              </span>
              <span className="text-sm font-semibold text-on-surface truncate">
                {doctor.specialty?.name || <span className="italic text-outline">Not specified</span>}
              </span>
            </div>

            {/* License Number & Authority */}
            <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-highest/60 flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-medium text-outline uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-secondary shrink-0" />
                License & Medical Board
              </span>
              <span className="text-sm font-mono font-bold text-on-surface truncate">
                {doctor.licenseNumber || <span className="italic text-error font-normal">No license number</span>}
              </span>
              <span className="text-[11px] text-on-surface-variant truncate">
                {doctor.medicalBoard || 'Medical board unspecified'}
              </span>
            </div>

            {/* Clinical Experience */}
            <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-highest/60 flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-medium text-outline uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-tertiary shrink-0" />
                Clinical Experience
              </span>
              <span className="text-sm font-bold text-on-surface font-mono truncate">
                {doctor.yearsOfExperience !== null && doctor.yearsOfExperience !== undefined
                  ? `${doctor.yearsOfExperience} Years Practice`
                  : 'Not specified'}
              </span>
            </div>

            {/* Consultation Fee */}
            <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-highest/60 flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-medium text-outline uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-secondary shrink-0" />
                Consultation Fee
              </span>
              <span className="text-sm font-bold text-secondary font-mono truncate">
                {doctor.consultationFee !== null && doctor.consultationFee !== undefined
                  ? `Rs. ${Number(doctor.consultationFee).toLocaleString('en-PK')} PKR`
                  : 'Rs. 0 PKR'}
              </span>
            </div>
          </div>

          {/* Doctor Bio & Practice Summary */}
          <div className="p-3 sm:p-4 rounded-xl bg-surface-container-low border border-surface-container-highest/70 flex flex-col gap-2 min-w-0 max-w-full">
            <span className="text-xs font-semibold text-on-surface flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary shrink-0" />
              Doctor Bio & Practice Summary
            </span>
            {doctor.bio && doctor.bio.trim().length > 0 ? (
              <div className="bg-surface-container p-3 sm:p-4 rounded-lg border border-surface-container-highest/40 min-w-0 max-w-full">
                <p className="text-xs text-on-surface leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] [word-break:break-word] font-normal min-w-0">
                  {doctor.bio}
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-surface-container/60 border border-dashed border-surface-container-highest text-xs text-outline italic flex items-center gap-2">
                <Info className="w-3.5 h-3.5 shrink-0" />
                No clinical biography or practice description provided yet by this doctor.
              </div>
            )}
          </div>

          {/* License Credential PDF Attachment */}
          <div className="p-3.5 rounded-xl bg-surface-container-high/40 border border-surface-container-highest flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0 max-w-full">
            <div className="flex items-center gap-2.5 min-w-0 max-w-full overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-on-surface truncate">
                  Licensure Credential Document (PDF)
                </span>
                <span className="text-[11px] text-outline font-mono truncate">
                  {doctor.credentialDocumentUrl
                    ? doctor.credentialDocumentUrl.split('/').pop()
                    : 'No document attached'}
                </span>
              </div>
            </div>

            {doctor.credentialDocumentUrl ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleViewCredential}
                className="gap-1.5 text-xs text-primary border-primary/30 hover:bg-primary/10 shrink-0 self-start sm:self-auto"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View PDF
              </Button>
            ) : (
              <span className="text-xs text-outline italic shrink-0">Missing document</span>
            )}
          </div>

          {/* Modal Actions Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-surface-container-highest mt-1">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs self-stretch sm:self-auto">
              Close
            </Button>

            <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end flex-wrap">
              {isApproved && onSuspend && !isSuspended && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Are you sure you want to SUSPEND Dr. ${doctorName}? The doctor will be immediately removed from the public directory and blocked from accessing their account.`
                      )
                    ) {
                      onSuspend(doctor.id);
                      onClose();
                    }
                  }}
                  className="gap-1 text-xs text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
                >
                  Suspend Doctor
                </Button>
              )}

              {isApproved && onReactivate && isSuspended && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Reactivate Dr. ${doctorName}'s operational account? They will be restored to the public directory.`
                      )
                    ) {
                      onReactivate(doctor.id);
                      onClose();
                    }
                  }}
                  className="gap-1 text-xs text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
                >
                  Reactivate Doctor
                </Button>
              )}

              {!isApproved && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onStartReject(doctor);
                  }}
                  className="gap-1 text-xs text-error border-error/30 hover:bg-error/10 hover:text-error flex-1 sm:flex-none justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject Application
                </Button>
              )}

              {!isApproved && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    onApprove(doctor.id);
                    onClose();
                  }}
                  disabled={isApproving || !doctor.licenseNumber}
                  className="gap-1 text-xs font-semibold flex-1 sm:flex-none justify-center"
                >
                  <Check className="w-3.5 h-3.5" />
                  {isApproving ? 'Approving...' : 'Approve Doctor'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
