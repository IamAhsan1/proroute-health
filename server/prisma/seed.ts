import { PrismaClient, Role, UserStatus, VerificationStatus } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

const ARGON_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 2 ** 16,
  timeCost: 3,
  parallelism: 1,
};

export const CORE_SPECIALTIES = [
  {
    name: 'General Medicine',
    slug: 'general-medicine',
    description: 'Comprehensive primary healthcare, routine checkups, acute conditions, and chronic disease management.',
    icon: 'stethoscope',
  },
  {
    name: 'Cardiology',
    slug: 'cardiology',
    description: 'Diagnosis and treatment of heart conditions, cardiovascular health, hypertension, and arrhythmias.',
    icon: 'heart-pulse',
  },
  {
    name: 'Dermatology',
    slug: 'dermatology',
    description: 'Skin health, dermatological diagnostics, hair, nails, and allergic skin conditions.',
    icon: 'sparkles',
  },
  {
    name: 'Neurology',
    slug: 'neurology',
    description: 'Brain, spinal cord, and nervous system disorders, migraines, neuropathies, and stroke prevention.',
    icon: 'brain',
  },
  {
    name: 'Orthopedics',
    slug: 'orthopedics',
    description: 'Bones, joints, ligaments, tendons, musculoskeletal trauma, sports injuries, and spine health.',
    icon: 'bone',
  },
  {
    name: 'ENT',
    slug: 'ent',
    description: 'Ear, nose, throat, sinus disorders, hearing health, voice conditions, and neck surgery.',
    icon: 'ear',
  },
  {
    name: 'Pediatrics',
    slug: 'pediatrics',
    description: 'Childhood healthcare, infant nutrition, developmental milestones, vaccinations, and adolescent care.',
    icon: 'baby',
  },
];

interface DemoDoctorSeed {
  email: string;
  name: string;
  specialtySlug: string;
  verificationStatus: VerificationStatus;
  consultationFee: number;
  bio: string;
  licenseNumber: string;
  medicalBoard: string;
  yearsOfExperience: number;
  timezone: string;
  slotDuration: number;
  bufferTime: number;
}

const DEMO_DOCTORS: DemoDoctorSeed[] = [
  {
    email: 'dr.ayesha@curalink.health',
    name: 'Dr. Ayesha Siddiqui',
    specialtySlug: 'cardiology',
    verificationStatus: VerificationStatus.APPROVED,
    consultationFee: 3500,
    bio: 'Consultant Interventional Cardiologist specializing in preventive cardiology, hypertension management, and non-invasive cardiac diagnostics.',
    licenseNumber: 'PMDC-48291-S',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 12,
    timezone: 'Asia/Karachi',
    slotDuration: 30,
    bufferTime: 5,
  },
  {
    email: 'dr.bilal@curalink.health',
    name: 'Dr. Bilal Ahmed',
    specialtySlug: 'general-medicine',
    verificationStatus: VerificationStatus.APPROVED,
    consultationFee: 2000,
    bio: 'Internal Medicine specialist focused on diabetes management, primary care diagnostics, preventive health screenings, and acute febrile illnesses.',
    licenseNumber: 'PMDC-51904-P',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 9,
    timezone: 'Asia/Karachi',
    slotDuration: 30,
    bufferTime: 5,
  },
  {
    email: 'dr.sana@curalink.health',
    name: 'Dr. Sana Tariq',
    specialtySlug: 'dermatology',
    verificationStatus: VerificationStatus.APPROVED,
    consultationFee: 3000,
    bio: 'Board-certified clinical dermatologist treating eczema, acne, autoimmune skin conditions, and dermatological allergies.',
    licenseNumber: 'PMDC-60312-P',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 8,
    timezone: 'Asia/Karachi',
    slotDuration: 30,
    bufferTime: 5,
  },
  {
    email: 'dr.kamran@curalink.health',
    name: 'Dr. Kamran Qureshi',
    specialtySlug: 'neurology',
    verificationStatus: VerificationStatus.APPROVED,
    consultationFee: 4000,
    bio: 'Senior Neurologist with fellowship training in migraine management, epilepsy care, peripheral neuropathy, and stroke rehabilitation.',
    licenseNumber: 'PMDC-39817-S',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 15,
    timezone: 'Asia/Karachi',
    slotDuration: 45,
    bufferTime: 10,
  },
  {
    email: 'dr.zainab@curalink.health',
    name: 'Dr. Zainab Farooq',
    specialtySlug: 'pediatrics',
    verificationStatus: VerificationStatus.APPROVED,
    consultationFee: 2500,
    bio: 'Pediatric specialist dedicated to newborn wellness, immunization counseling, childhood nutrition, and respiratory infections.',
    licenseNumber: 'PMDC-64120-P',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 7,
    timezone: 'Asia/Karachi',
    slotDuration: 30,
    bufferTime: 5,
  },
  {
    email: 'dr.usman@curalink.health',
    name: 'Dr. Usman Raza',
    specialtySlug: 'orthopedics',
    verificationStatus: VerificationStatus.APPROVED,
    consultationFee: 3200,
    bio: 'Orthopedic surgeon experienced in sports injuries, joint preservation, spine ergonomics, and post-fracture rehabilitation.',
    licenseNumber: 'PMDC-44782-P',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 11,
    timezone: 'Asia/Karachi',
    slotDuration: 30,
    bufferTime: 5,
  },
  {
    email: 'dr.pending@curalink.health',
    name: 'Dr. Hamza Malik',
    specialtySlug: 'ent',
    verificationStatus: VerificationStatus.PENDING,
    consultationFee: 2800,
    bio: 'ENT specialist focusing on chronic sinusitis, hearing evaluations, and pediatric tonsil care. Application awaiting admin verification.',
    licenseNumber: 'PMDC-77401-P',
    medicalBoard: 'Pakistan Medical & Dental Council (PMDC)',
    yearsOfExperience: 6,
    timezone: 'Asia/Karachi',
    slotDuration: 30,
    bufferTime: 5,
  },
];

const DEMO_PATIENTS = [
  {
    email: 'patient@curalink.health',
    name: 'Ali Hassan',
    phone: '+92-300-5550101',
    gender: 'MALE',
    bloodGroup: 'B+',
    allergies: 'None reported',
    emergencyContactName: 'Omar Hassan',
    emergencyContactPhone: '+92-300-5550199',
  },
  {
    email: 'patient2@curalink.health',
    name: 'Fatima Noor',
    phone: '+92-321-5550202',
    gender: 'FEMALE',
    bloodGroup: 'O+',
    allergies: 'Penicillin (mild rash)',
    emergencyContactName: 'Sara Noor',
    emergencyContactPhone: '+92-321-5550299',
  },
];

export async function seedSpecialties() {
  console.log('Seeding core medical specialties...');
  const specialtyBySlug = new Map<string, string>();

  for (const item of CORE_SPECIALTIES) {
    const specialty = await prisma.specialty.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        icon: item.icon,
        isActive: true,
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        icon: item.icon,
        isActive: true,
      },
    });
    specialtyBySlug.set(specialty.slug, specialty.id);
    console.log(`- Upserted specialty: ${specialty.name} (${specialty.slug})`);
  }

  console.log(`Successfully seeded ${CORE_SPECIALTIES.length} core specialties.`);
  return specialtyBySlug;
}

export async function seedSuperAdmin() {
  console.log('Seeding Root Super Admin account...');

  const superAdminEmail = process.env.SUPERADMIN_EMAIL || 'superadmin@curalink.health';
  const superAdminPassword = process.env.SUPERADMIN_PASSWORD || 'SuperAdmin123!';
  const superAdminHash = await argon2.hash(superAdminPassword, ARGON_OPTIONS);

  const superAdminUser = await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: {
      role: Role.SUPER_ADMIN,
      isEmailVerified: true,
      status: UserStatus.ACTIVE,
      passwordHash: superAdminHash,
    },
    create: {
      email: superAdminEmail,
      passwordHash: superAdminHash,
      role: Role.SUPER_ADMIN,
      isEmailVerified: true,
      status: UserStatus.ACTIVE,
      patient: {
        create: {
          name: 'Root Super Administrator',
        },
      },
    },
  });
  console.log(`- Upserted Super Admin: ${superAdminUser.email} (Role: ${superAdminUser.role})`);
}

export async function seedDemoAdmin() {
  console.log('Seeding Clinical Operations Admin account...');
  const adminEmail = process.env.DEMO_ADMIN_EMAIL || 'admin@curalink.health';
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD || 'Admin123!';
  const adminHash = await argon2.hash(adminPassword, ARGON_OPTIONS);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: Role.ADMIN,
      isEmailVerified: true,
      status: UserStatus.ACTIVE,
    },
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      role: Role.ADMIN,
      isEmailVerified: true,
      status: UserStatus.ACTIVE,
      patient: {
        create: {
          name: 'Clinical Operations Admin',
        },
      },
    },
  });
  console.log(`- Upserted Admin: ${adminUser.email} (Role: ${adminUser.role})`);
}

export async function seedDemoDoctors(specialtyBySlug: Map<string, string>) {
  console.log('Seeding demo doctors and weekly availability schedules...');
  const doctorPassword = process.env.DEMO_DOCTOR_PASSWORD || 'Doctor123!';
  const doctorHash = await argon2.hash(doctorPassword, ARGON_OPTIONS);

  for (const doc of DEMO_DOCTORS) {
    const specialtyId = specialtyBySlug.get(doc.specialtySlug) ?? null;

    const user = await prisma.user.upsert({
      where: { email: doc.email },
      update: {
        role: Role.DOCTOR,
        isEmailVerified: true,
        status: UserStatus.ACTIVE,
      },
      create: {
        email: doc.email,
        passwordHash: doctorHash,
        role: Role.DOCTOR,
        isEmailVerified: true,
        status: UserStatus.ACTIVE,
      },
    });

    const professional = await prisma.professional.upsert({
      where: { userId: user.id },
      update: {
        name: doc.name,
        specialtyId,
        consultationFee: doc.consultationFee,
        bio: doc.bio,
        medicalBoard: doc.medicalBoard,
        yearsOfExperience: doc.yearsOfExperience,
        timezone: doc.timezone,
      },
      create: {
        userId: user.id,
        name: doc.name,
        profession: 'DOCTOR',
        specialtyId,
        verificationStatus: doc.verificationStatus,
        consultationFee: doc.consultationFee,
        bio: doc.bio,
        licenseNumber: doc.licenseNumber,
        medicalBoard: doc.medicalBoard,
        yearsOfExperience: doc.yearsOfExperience,
        verifiedAt: doc.verificationStatus === VerificationStatus.APPROVED ? new Date() : null,
        timezone: doc.timezone,
      },
    });

    // Seed Mon-Sat split-shift availability only if no rules exist yet (idempotent)
    if (doc.verificationStatus === VerificationStatus.APPROVED) {
      const existingRules = await prisma.doctorAvailability.count({
        where: { professionalId: professional.id },
      });

      if (existingRules === 0) {
        const scheduleRows = [
          // Monday (1) to Friday (5): Morning 09:00-13:00 + Evening 17:00-21:00
          ...[1, 2, 3, 4, 5].flatMap((dayOfWeek) => [
            {
              professionalId: professional.id,
              dayOfWeek,
              startTime: '09:00',
              endTime: '13:00',
              slotDuration: doc.slotDuration,
              bufferTime: doc.bufferTime,
              isActive: true,
            },
            {
              professionalId: professional.id,
              dayOfWeek,
              startTime: '17:00',
              endTime: '21:00',
              slotDuration: doc.slotDuration,
              bufferTime: doc.bufferTime,
              isActive: true,
            },
          ]),
          // Saturday (6): Morning clinic 10:00-14:00
          {
            professionalId: professional.id,
            dayOfWeek: 6,
            startTime: '10:00',
            endTime: '14:00',
            slotDuration: doc.slotDuration,
            bufferTime: doc.bufferTime,
            isActive: true,
          },
          // Sunday (0): Off
          {
            professionalId: professional.id,
            dayOfWeek: 0,
            startTime: '09:00',
            endTime: '17:00',
            slotDuration: doc.slotDuration,
            bufferTime: doc.bufferTime,
            isActive: false,
          },
        ];

        await prisma.doctorAvailability.createMany({ data: scheduleRows });
      }
    }

    console.log(`- Upserted Doctor: ${doc.name} <${doc.email}> [${doc.verificationStatus}]`);
  }
}

export async function seedDemoPatients() {
  console.log('Seeding demo patient accounts...');
  const patientPassword = process.env.DEMO_PATIENT_PASSWORD || 'Patient123!';
  const patientHash = await argon2.hash(patientPassword, ARGON_OPTIONS);

  for (const pat of DEMO_PATIENTS) {
    const user = await prisma.user.upsert({
      where: { email: pat.email },
      update: {
        role: Role.PATIENT,
        isEmailVerified: true,
        status: UserStatus.ACTIVE,
      },
      create: {
        email: pat.email,
        passwordHash: patientHash,
        role: Role.PATIENT,
        isEmailVerified: true,
        status: UserStatus.ACTIVE,
      },
    });

    await prisma.patient.upsert({
      where: { userId: user.id },
      update: {
        name: pat.name,
        phone: pat.phone,
        gender: pat.gender,
        bloodGroup: pat.bloodGroup,
        allergies: pat.allergies,
        emergencyContactName: pat.emergencyContactName,
        emergencyContactPhone: pat.emergencyContactPhone,
      },
      create: {
        userId: user.id,
        name: pat.name,
        phone: pat.phone,
        gender: pat.gender,
        bloodGroup: pat.bloodGroup,
        allergies: pat.allergies,
        emergencyContactName: pat.emergencyContactName,
        emergencyContactPhone: pat.emergencyContactPhone,
      },
    });

    console.log(`- Upserted Patient: ${pat.name} <${pat.email}>`);
  }
}

async function main() {
  try {
    const specialtyBySlug = await seedSpecialties();
    await seedSuperAdmin();

    // Production safety guard: only seed synthetic demo users when not in production,
    // or when SEED_DEMO_DATA=true is explicitly passed.
    const shouldSeedDemo =
      process.env.NODE_ENV !== 'production' || process.env.SEED_DEMO_DATA === 'true';

    if (shouldSeedDemo) {
      await seedDemoAdmin();
      await seedDemoDoctors(specialtyBySlug);
      await seedDemoPatients();
      console.log('\n✅ Seed complete! Demo accounts ready across SUPER_ADMIN, ADMIN, DOCTOR, and PATIENT roles.');
    } else {
      console.log('\nℹ️  Production mode detected — skipped demo accounts (set SEED_DEMO_DATA=true to include them).');
    }
  } catch (error) {
    console.error('Failed to seed database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Execute directly if run as main entrypoint
if (process.argv[1]?.endsWith('seed.ts')) {
  main();
}
