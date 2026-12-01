import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { specialtyService, Specialty } from '../../../services/specialty.service';
import { getSpecialtyLucideIcon } from '../components/DoctorCard';
import {
  Layers,
  Search,
  ArrowRight,
  ShieldCheck,
  Building2,
  X,
  CheckCircle2,
  Users,
  Activity,
  HeartPulse,
} from 'lucide-react';

// Common clinical symptoms mapped to specialty slugs for rich patient triage
const SPECIALTY_SYMPTOM_MAP: Record<string, string[]> = {
  cardiology: ['Chest Pain', 'Palpitations', 'Shortness of Breath', 'Hypertension'],
  dermatology: ['Skin Rash', 'Acne & Scars', 'Eczema', 'Hair Fall'],
  neurology: ['Migraines', 'Dizziness', 'Numbness', 'Sleep Disorders'],
  orthopedics: ['Joint Pain', 'Back Pain', 'Fractures', 'Sports Injury'],
  pediatrics: ['Child Immunization', 'Infant Fever', 'Nutrition & Growth', 'Cough'],
  gynecology: ['Prenatal Care', 'Hormonal Balance', 'PCOS Management', 'Ultrasounds'],
  general_medicine: ['Chronic Fatigue', 'Fever & Flu', 'Diabetes Care', 'General Checkup'],
  psychiatry: ['Anxiety', 'Depression', 'Panic Attacks', 'Stress Management'],
};

const POPULAR_DEPARTMENT_FILTERS = [
  'All',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
];

export const SpecialtiesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All');

  const { data: specialties = [], isLoading } = useQuery<Specialty[]>({
    queryKey: ['activeSpecialties'],
    queryFn: specialtyService.getActiveSpecialties,
    staleTime: 1000 * 60 * 10,
  });

  const filtered = specialties.filter((s) => {
    // 1. Category tag filter
    if (activeCategoryFilter !== 'All' && s.name.toLowerCase() !== activeCategoryFilter.toLowerCase()) {
      return false;
    }

    // 2. Search term filter
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;

    const symptoms = SPECIALTY_SYMPTOM_MAP[s.slug] || [];
    const matchesSymptom = symptoms.some((sym) => sym.toLowerCase().includes(q));

    return (
      s.name.toLowerCase().includes(q) ||
      (s.description && s.description.toLowerCase().includes(q)) ||
      s.slug.toLowerCase().includes(q) ||
      matchesSymptom
    );
  });

  return (
    <div className="w-full min-h-screen bg-background text-on-surface py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Header Hero Banner with Rich Medical Aesthetics */}
        <div className="relative overflow-hidden rounded-3xl bg-surface-container border border-surface-container-highest p-6 sm:p-12 shadow-sm">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-20 w-60 h-60 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold tracking-wide w-fit">
              <ShieldCheck className="w-4 h-4" />
              <span>ACCREDITED CLINICAL DEPARTMENTS</span>
            </div>
            <h1 className="font-headline font-extrabold text-3xl sm:text-5xl tracking-tight text-on-surface">
              Explore Board-Certified <span className="text-primary">Medical Specialties</span>
            </h1>
            <p className="text-on-surface-variant text-xs sm:text-base leading-relaxed">
              Find verified doctors across all healthcare specialties. Search by department or symptoms and book your consultation in seconds.
            </p>

            {/* Quick Metrics Ticker */}
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-on-surface-variant font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>100% PMDC Licensed Specialists</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-primary" />
                <span>Guaranteed Appointment Times</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-secondary" />
                <span>Same-Day Consultations</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Dynamic Filter Toolbar */}
        <div className="bg-surface-container border border-surface-container-highest rounded-3xl p-5 sm:p-6 flex flex-col gap-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-outline absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search specialty, clinical condition, or symptom (e.g. Chest pain, Acne, Migraine)..."
                className="w-full pl-11 pr-10 py-3 rounded-2xl bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none text-xs sm:text-sm text-on-surface placeholder:text-outline transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-1 rounded-full"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-outline self-end sm:self-center">
              <Layers className="w-4 h-4 text-primary" />
              <span>
                Showing {filtered.length} of {specialties.length} Departments
              </span>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-semibold text-outline mr-1 shrink-0">Filter by:</span>
            {POPULAR_DEPARTMENT_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategoryFilter(cat);
                  setSearchTerm('');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  activeCategoryFilter === cat
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="rounded-3xl bg-surface border border-surface-container-highest p-6 flex flex-col gap-4 animate-pulse"
              >
                <div className="w-12 h-12 rounded-2xl bg-surface-container-highest" />
                <div className="h-5 w-1/2 rounded bg-surface-container-highest" />
                <div className="h-4 w-full rounded bg-surface-container-highest" />
                <div className="h-8 w-28 rounded-xl bg-surface-container-highest mt-2" />
              </div>
            ))}
          </div>
        )}

        {/* Specialties Bento Grid */}
        {!isLoading && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((spec) => {
              const SpecIcon = getSpecialtyLucideIcon(spec.slug);
              const symptoms = SPECIALTY_SYMPTOM_MAP[spec.slug] || [
                'Clinical Consultation',
                'Diagnosis & Therapy',
                'Preventive Care',
              ];

              return (
                <div
                  key={spec.id}
                  className="rounded-3xl bg-surface border border-surface-container-highest/80 hover:border-primary/50 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between gap-6 group relative overflow-hidden"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary group-hover:scale-105 transition-all shadow-xs">
                        <SpecIcon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Doctors Available
                      </span>
                    </div>

                    <div>
                      <h3 className="font-headline font-bold text-xl text-on-surface group-hover:text-primary transition-colors">
                        {spec.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant line-clamp-2 mt-1.5 leading-relaxed">
                        {spec.description ||
                          `Comprehensive clinical diagnosis, treatment protocols, and continuous medical management within the ${spec.name.toLowerCase()} department.`}
                      </p>
                    </div>

                    {/* Common Condition Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {symptoms.map((sym) => (
                        <span
                          key={sym}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-surface-container-high/60 text-outline border border-surface-container-highest"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-surface-container-highest/60 flex items-center justify-between">
                    <div className="text-[11px] text-on-surface-variant flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-primary" />
                      <span>Verified Specialists</span>
                    </div>
                    <Link
                      to={`/doctors?specialty=${encodeURIComponent(spec.slug)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary transition-all group-hover:shadow-xs"
                    >
                      <span>Find Doctors</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filtered.length === 0 && (
          <div className="rounded-3xl bg-surface border border-surface-container-highest p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-surface-container-high text-outline flex items-center justify-center">
              <Building2 className="w-7 h-7" />
            </div>
            <h3 className="font-headline font-bold text-xl text-on-surface">
              No matching medical specialties
            </h3>
            <p className="text-xs text-on-surface-variant max-w-sm">
              We couldn't find any clinical specialty matching "{searchTerm}". Try another search term or reset your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setActiveCategoryFilter('All');
              }}
              className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors"
            >
              Show All Specialties
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpecialtiesPage;
