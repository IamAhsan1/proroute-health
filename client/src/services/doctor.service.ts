import { axiosInstance } from '../api/axios';

export interface PublicDoctor {
  id: string;
  userId?: string;
  name: string;
  avatarUrl?: string | null;
  specialty: {
    id: string;
    name: string;
    slug: string;
  } | null;
  bio: string | null;
  consultationFee: number | null;
  yearsOfExperience: number | null;
  verificationStatus: 'APPROVED';
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
}

export interface PaginatedApiResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface DoctorProfile {
  id: string;
  name?: string | null;
  profession: string;
  specialtyId: string | null;
  specialty: {
    id: string;
    name: string;
    slug: string;
  } | null;
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  consultationFee: number | null;
  bio: string | null;
  licenseNumber: string | null;
  medicalBoard: string | null;
  yearsOfExperience: number | null;
  credentialDocumentUrl: string | null;
  rejectionReason: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateDoctorProfilePayload {
  name?: string;
  specialtyId?: string;
  consultationFee?: number;
  bio?: string;
  licenseNumber?: string;
  medicalBoard?: string;
  yearsOfExperience?: number;
  credentialDocumentUrl?: string;
}

export interface PendingDoctor {
  id: string;
  userId?: string;
  phone?: string | null;
  avatarUrl?: string | null;
  status?: 'ACTIVE' | 'SUSPENDED';
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
    status?: 'ACTIVE' | 'SUSPENDED';
    isEmailVerified: boolean;
  };
  specialty: {
    id: string;
    name: string;
    slug: string;
  } | null;
  licenseNumber: string | null;
  medicalBoard: string | null;
  yearsOfExperience: number | null;
  credentialDocumentUrl: string | null;
  consultationFee: number | null;
  bio: string | null;
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const doctorService = {
  // Public directory discovery
  async getPublicDoctors(params?: {
    specialtyId?: string;
    specialty?: string;
    search?: string;
    maxFee?: number;
    page?: number;
    limit?: number;
  }): Promise<{ doctors: PublicDoctor[]; pagination: PaginationMeta }> {
    const queryParams: Record<string, any> = {};
    const specialtyVal = params?.specialty || params?.specialtyId;
    if (specialtyVal) queryParams.specialty = specialtyVal;
    if (params?.search) queryParams.search = params.search;
    if (params?.maxFee !== undefined) queryParams.maxFee = params.maxFee;
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;

    const res = await axiosInstance.get<PaginatedApiResponse<PublicDoctor>>('/api/v1/doctors', {
      params: queryParams,
    });
    return {
      doctors: res.data.data,
      pagination: res.data.pagination,
    };
  },

  // Doctor authenticated /me endpoints
  async getMyDoctorProfile(): Promise<DoctorProfile> {
    const res = await axiosInstance.get<ApiResponse<DoctorProfile>>('/api/v1/professionals/me');
    return res.data.data;
  },

  async updateMyDoctorProfile(payload: UpdateDoctorProfilePayload): Promise<DoctorProfile> {
    const res = await axiosInstance.patch<ApiResponse<DoctorProfile>>('/api/v1/professionals/me', payload);
    return res.data.data;
  },

  // Admin verification endpoints
  async getPendingDoctors(page = 1, limit = 20): Promise<{ pendingDoctors: PendingDoctor[]; pagination: PaginationMeta }> {
    const res = await axiosInstance.get<PaginatedApiResponse<PendingDoctor>>('/api/v1/admin/doctors/pending', {
      params: { page, limit },
    });
    return {
      pendingDoctors: res.data.data,
      pagination: res.data.pagination,
    };
  },

  async approveDoctor(professionalId: string): Promise<ApiResponse<DoctorProfile>> {
    const res = await axiosInstance.patch<ApiResponse<DoctorProfile>>(`/api/v1/admin/doctors/${professionalId}/approve`);
    return res.data;
  },

  async rejectDoctor(professionalId: string, rejectionReason: string): Promise<ApiResponse<DoctorProfile>> {
    const res = await axiosInstance.patch<ApiResponse<DoctorProfile>>(`/api/v1/admin/doctors/${professionalId}/reject`, {
      rejectionReason,
    });
    return res.data;
  },

  async suspendDoctor(professionalId: string): Promise<ApiResponse<DoctorProfile>> {
    const res = await axiosInstance.patch<ApiResponse<DoctorProfile>>(`/api/v1/admin/doctors/${professionalId}/suspend`);
    return res.data;
  },

  async reactivateDoctor(professionalId: string): Promise<ApiResponse<DoctorProfile>> {
    const res = await axiosInstance.patch<ApiResponse<DoctorProfile>>(`/api/v1/admin/doctors/${professionalId}/reactivate`);
    return res.data;
  },

  async getAllDoctors(params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ doctors: PendingDoctor[]; pagination: PaginationMeta }> {
    const res = await axiosInstance.get<PaginatedApiResponse<PendingDoctor>>('/api/v1/admin/doctors', {
      params,
    });
    return {
      doctors: res.data.data,
      pagination: res.data.pagination,
    };
  },
};
