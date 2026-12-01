// Curated high-resolution medical photography & practitioner avatars
// Used across Hero sections, Public Doctor Directory, and Social Proof feeds.

export const CLINICAL_DOCTOR_ASSETS = [
  {
    id: 'doc-hero',
    name: 'Dr. Ayesha Malik',
    specialty: 'Senior Cardiologist & Interventionalist',
    credentials: 'FCPS (Cardiology), PMDC Verified',
    experience: '14 Yrs Experience',
    hospital: 'Shifa Clinical Hospital',
    rating: 4.98,
    reviewsCount: 312,
    avatarUrl:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600',
    status: 'ACTIVE_NOW',
    nextSlot: 'Today, 4:30 PM',
  },
  {
    id: 'doc-neuro',
    name: 'Dr. Tariq Mahmood',
    specialty: 'Consultant Neurologist',
    credentials: 'MRCP (UK), PMDC Verified',
    experience: '11 Yrs Experience',
    hospital: 'National Medical Center',
    rating: 4.94,
    reviewsCount: 184,
    avatarUrl:
      'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
    status: 'ACTIVE_NOW',
    nextSlot: 'Tomorrow, 11:00 AM',
  },
  {
    id: 'doc-derma',
    name: 'Dr. Zainab Farooq',
    specialty: 'Clinical Dermatologist & Laser Surgeon',
    credentials: 'MBBS, MCPS (Dermatology)',
    experience: '9 Yrs Experience',
    hospital: 'Aga Khan Specialist Care',
    rating: 4.96,
    reviewsCount: 247,
    avatarUrl:
      'https://images.unsplash.com/photo-1594824813583-b54e389e0b46?auto=format&fit=crop&q=80&w=600',
    status: 'ACTIVE_NOW',
    nextSlot: 'Today, 6:00 PM',
  },
  {
    id: 'doc-ortho',
    name: 'Dr. Bilal Qureshi',
    specialty: 'Orthopedic & Joint Replacement Specialist',
    credentials: 'FRCS (Orth), PMDC Verified',
    experience: '16 Yrs Experience',
    hospital: 'Orthopedic Institute',
    rating: 4.91,
    reviewsCount: 168,
    avatarUrl:
      'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=600',
    status: 'ACTIVE_NOW',
    nextSlot: 'Wed, 2:15 PM',
  },
];

export const PATIENT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
];

export interface VerifiedReview {
  id: string;
  patientName: string;
  patientAvatar: string;
  rating: number;
  date: string;
  comment: string;
  treatment: string;
  verifiedBooking: boolean;
}

export const SAMPLE_DOCTOR_REVIEWS: VerifiedReview[] = [
  {
    id: 'rev-1',
    patientName: 'Khurram Shehzad',
    patientAvatar: PATIENT_AVATARS[1],
    rating: 5,
    date: '3 days ago',
    comment:
      'Extremely thorough consultation. The doctor listened attentively to all my symptoms without rushing and explained the medication plan clearly. The video stream was crystal clear.',
    treatment: 'Hypertension Follow-up',
    verifiedBooking: true,
  },
  {
    id: 'rev-2',
    patientName: 'Saima Noor',
    patientAvatar: PATIENT_AVATARS[0],
    rating: 5,
    date: '1 week ago',
    comment:
      'Booking was instant with zero hassle. I was able to upload my ECG and blood test results directly into the portal beforehand, and the doctor had already reviewed them when we started.',
    treatment: 'Cardiovascular Assessment',
    verifiedBooking: true,
  },
  {
    id: 'rev-3',
    patientName: 'Farhan Akhtar',
    patientAvatar: PATIENT_AVATARS[3],
    rating: 5,
    date: '2 weeks ago',
    comment:
      'Very professional and polite. Provided practical lifestyle recommendations alongside the prescription. Great to have such senior verified specialists available online.',
    treatment: 'Chest Discomfort Consultation',
    verifiedBooking: true,
  },
];
