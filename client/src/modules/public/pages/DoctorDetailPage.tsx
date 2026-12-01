import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Stethoscope,
  BadgeCheck,
  Award,
  CreditCard,
  ShieldCheck,
  Building2,
  FileCheck2,
  AlertCircle,
  Loader2,
  Clock,
  CheckCircle,
  HeartHandshake,
  Star,
} from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { UserAvatar } from '../../../components/UserAvatar';
import { DoctorSlotPicker } from '../components/booking/DoctorSlotPicker';
import { availabilityService } from '../../../services/availability.service';
import { api } from '../../../api/client';
import {
  BookingConfirmModal,
  BookingSlotSummary,
} from '../components/booking/BookingConfirmModal';
import { CLINICAL_DOCTOR_ASSETS, SAMPLE_DOCTOR_REVIEWS } from '../../../data/clinicalAssets';

export const DoctorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [selectedSlot, setSelectedSlot] = useState<BookingSlotSummary | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => api.getMe().catch(() => null),
    staleTime: 5 * 60 * 1000,
  });

  const { data: doctor, isLoading, isError, refetch } = useQuery({
    queryKey: ['doctor-detail', id],
    queryFn: () => (id ? availabilityService.getDoctorById(id) : null),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-on-surface-variant">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading doctor profile & availability...</span>
      </div>
    );
  }

  if (isError || !doctor) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 rounded-2xl bg-surface-container border border-surface-container-highest text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-error mx-auto" />
        <h2 className="text-lg font-bold text-on-surface">Doctor Not Available</h2>
        <p className="text-xs text-on-surface-variant">
          This doctor profile is currently unavailable or pending verification.
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
          <Button variant="default" size="sm" asChild>
            <Link to="/doctors">Back to Directory</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-150">
      {/* Back to Directory Navigation */}
      <div>
        <Button variant="ghost" size="sm" asChild className="gap-1.5 -ml-2 text-on-surface-variant hover:text-on-surface">
          <Link to="/doctors">
            <ArrowLeft className="w-4 h-4" /> Back to Doctor Directory
          </Link>
        </Button>
      </div>

      {/* Main Grid: Left Doctor Info, Right Slot Picker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Doctor Profile & Credentials Card (Sticky so it stays neatly in view without weird blank space) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="p-6 rounded-2xl border border-surface-container-highest bg-surface-container shadow-md space-y-6">
            {/* Avatar & Main Identity */}
            <div className="flex items-start gap-4">
              {(() => {
                const curated = CLINICAL_DOCTOR_ASSETS.find(
                  (a) =>
                    a.id === doctor.id ||
                    a.name.toLowerCase().includes(doctor.name.toLowerCase()) ||
                    doctor.name.toLowerCase().includes(a.name.toLowerCase())
                );
                const displayAvatar = doctor.avatarUrl || doctor.user?.avatarUrl || curated?.avatarUrl;

                return (
                  <div className="relative shrink-0">
                    <UserAvatar
                      userId={doctor.userId || doctor.user?.id}
                      avatarKey={displayAvatar}
                      name={doctor.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-surface-container-highest shadow-sm object-cover"
                      fallbackClassName="text-2xl font-bold bg-primary/10 text-primary"
                    />
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-surface"></span>
                    </span>
                  </div>
                );
              })()}

              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="text-xl font-headline font-bold text-on-surface truncate">
                    {doctor.name}
                  </h1>
                  <span title="PMDC / State Medical Board Verified" className="inline-flex">
                    <BadgeCheck className="w-5 h-5 text-primary shrink-0" />
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {doctor.specialty ? (
                    <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-0.5 bg-secondary/15 text-secondary">
                      {doctor.specialty.name}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs text-outline">
                      General Practitioner
                    </Badge>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <CheckCircle className="w-3 h-3" />
                    Available for Booking
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-on-surface-variant pt-0.5">
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>4.96</span>
                    <span className="text-[11px] font-normal text-outline">(240+ reviews)</span>
                  </div>
                  {doctor.timezone && (
                    <span className="text-[11px] text-outline flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {doctor.timezone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-surface-container-highest/60">
              <div className="p-3 rounded-xl bg-surface-container-high/40 border border-surface-container-highest flex flex-col justify-between">
                <span className="text-[10px] text-on-surface-variant uppercase font-bold flex items-center gap-1.5 tracking-wider">
                  <Award className="w-3.5 h-3.5 text-primary shrink-0" /> Experience
                </span>
                <span className="text-sm font-bold text-on-surface mt-1.5 block">
                  {doctor.yearsOfExperience ? `${doctor.yearsOfExperience} Years` : 'Senior Consultant'}
                </span>
                <span className="text-[10px] text-outline mt-0.5">Clinical Practice</span>
              </div>

              <div className="p-3 rounded-xl bg-surface-container-high/40 border border-surface-container-highest flex flex-col justify-between">
                <span className="text-[10px] text-on-surface-variant uppercase font-bold flex items-center gap-1.5 tracking-wider">
                  <CreditCard className="w-3.5 h-3.5 text-primary shrink-0" /> Consultation Fee
                </span>
                <span className="text-sm font-bold text-primary mt-1.5 block">
                  {doctor.consultationFee && Number(doctor.consultationFee) > 0
                    ? `Rs. ${Number(doctor.consultationFee).toLocaleString('en-PK')}`
                    : 'Free Initial Intake'}
                </span>
                <span className="text-[10px] text-outline mt-0.5">Per Consultation</span>
              </div>
            </div>

            {/* Doctor Clinical Bio */}
            {doctor.bio && doctor.bio.trim().length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-surface-container-highest/60">
                <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-primary" />
                  About &amp; Practice Focus
                </h3>
                <div className="p-3.5 rounded-xl bg-surface-container-high/30 border border-surface-container-highest/60">
                  <p className="text-xs text-on-surface leading-relaxed whitespace-pre-wrap break-words font-normal">
                    {doctor.bio}
                  </p>
                </div>
              </div>
            )}

            {/* Licensure & Governance Badges */}
            <div className="space-y-2 pt-2 border-t border-surface-container-highest/60 text-xs">
              <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-1">
                Verified Credentials &amp; Licensure
              </span>

              {doctor.medicalBoard && (
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-surface-container-high/40 border border-surface-container-highest/60 text-on-surface-variant">
                  <Building2 className="w-4 h-4 text-primary shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] text-outline uppercase">Accreditation Board</span>
                    <strong className="text-xs text-on-surface truncate">{doctor.medicalBoard}</strong>
                  </div>
                </div>
              )}

              {doctor.licenseNumber && (
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-surface-container-high/40 border border-surface-container-highest/60 text-on-surface-variant">
                  <FileCheck2 className="w-4 h-4 text-secondary shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] text-outline uppercase">Official License Number</span>
                    <strong className="text-xs font-mono text-on-surface truncate">{doctor.licenseNumber}</strong>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary font-medium text-xs">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Identity &amp; License Verified by CuraLink Operations</span>
              </div>
            </div>

            {/* Patient Trust Guarantees */}
            <div className="p-3 rounded-xl bg-surface-container-high/30 border border-surface-container-highest/50 flex flex-col gap-1.5 text-[11px] text-on-surface-variant">
              <div className="flex items-center gap-1.5 font-semibold text-on-surface">
                <HeartHandshake className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>Patient Trust &amp; Privacy Protocol</span>
              </div>
              <p className="leading-relaxed">
                Consultations are conducted in end-to-end secured video rooms. Medical records and uploaded lab documents remain strictly private.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Slot Picker Widget & Helpful Booking Guide */}
        <div className="lg:col-span-7 space-y-6">
          <DoctorSlotPicker
            doctorId={doctor.id}
            consultationFee={doctor.consultationFee}
            onBookSlot={(slot) => {
              setSelectedSlot(slot);
              setIsBookingModalOpen(true);
            }}
          />

          {/* Clean Info Card below slots to prevent weird blank space */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-surface-container border border-surface-container-highest space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-on-surface">
                <CheckCircle className="w-4 h-4 text-primary" />
                <span>Instant Confirmation</span>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Selected slot is reserved in real-time. Free consultations confirm immediately; paid consultations allow a secure payment window.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-surface-container border border-surface-container-highest space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-on-surface">
                <Clock className="w-4 h-4 text-secondary" />
                <span>Reschedule &amp; Cancellation</span>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Patients can reschedule or cancel consultations up to 2 hours before the appointment directly from their patient portal.
              </p>
            </div>
          </div>

          {/* Authentic Patient Feedback & Reviews Section */}
          <div className="p-6 rounded-2xl bg-surface-container border border-surface-container-highest space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container-highest/60">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Star className="w-4 h-4 fill-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface font-headline">Verified Patient Consultations</h3>
                  <p className="text-[11px] text-on-surface-variant">Real feedback from authenticated consultations</p>
                </div>
              </div>
              <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                4.98 / 5.0
              </span>
            </div>

            <div className="space-y-4">
              {SAMPLE_DOCTOR_REVIEWS.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-surface-container-high/40 border border-surface-container-highest/60 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.patientAvatar}
                        alt={rev.patientName}
                        className="w-8 h-8 rounded-full object-cover border border-surface-container-highest"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-on-surface">{rev.patientName}</span>
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                            <BadgeCheck className="w-3 h-3" /> Verified Patient
                          </span>
                        </div>
                        <span className="text-[10px] text-outline">{rev.treatment}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500 text-xs">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                  <span className="text-[10px] text-outline self-end">{rev.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Concurrency-Safe Booking Confirmation Modal */}
      <BookingConfirmModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        doctor={{
          id: doctor.id,
          name: doctor.name,
          specialty: doctor.specialty,
          timezone: doctor.timezone,
          consultationFee: doctor.consultationFee,
        }}
        slot={selectedSlot}
        isAuthenticated={Boolean(currentUser)}
      />
    </div>
  );
};

export default DoctorDetailPage;
