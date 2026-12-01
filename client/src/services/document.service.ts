import { axiosInstance } from '../api/axios';

export type DocumentCategory =
  | 'LAB_REPORT'
  | 'PRESCRIPTION'
  | 'IMAGING_XRAY'
  | 'DOCTOR_CREDENTIAL'
  | 'AVATAR'
  | 'OTHER';

export interface MedicalDocumentDto {
  id: string;
  appointmentId: string | null;
  uploadedById: string;
  title: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  s3Key: string;
  category: DocumentCategory;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PresignUploadResponse {
  uploadUrl: string;
  s3Key: string;
  expiresInSeconds: number;
  headers?: Record<string, string>;
}

export interface DownloadUrlResponse {
  downloadUrl: string;
  fileName: string;
  mimeType: string;
  expiresInSeconds: number;
}

export const documentService = {
  async presignUpload(data: {
    category: DocumentCategory;
    fileName: string;
    mimeType: string;
    fileSize: number;
    appointmentId?: string;
    title?: string;
  }): Promise<PresignUploadResponse> {
    const res = await axiosInstance.post<{ success: boolean; data: PresignUploadResponse }>(
      '/api/v1/documents/presign-upload',
      data
    );
    return res.data.data;
  },

  async uploadDirectToStorage(
    uploadUrl: string,
    file: File,
    additionalHeaders?: Record<string, string>
  ): Promise<void> {
    const contentType = additionalHeaders?.['Content-Type'] || file.type || 'application/pdf';
    const headers: Record<string, string> = {
      ...additionalHeaders,
      'Content-Type': contentType,
    };

    const res = await fetch(uploadUrl, {
      method: 'PUT',
      headers,
      body: file,
    });

    if (!res.ok) {
      throw new Error(`Cloud storage upload failed with status ${res.status}`);
    }
  },

  async confirmUpload(data: {
    category: DocumentCategory;
    s3Key: string;
    title: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    appointmentId?: string;
  }): Promise<MedicalDocumentDto> {
    const res = await axiosInstance.post<{ success: boolean; data: MedicalDocumentDto }>(
      '/api/v1/documents/confirm',
      data
    );
    return res.data.data;
  },

  async uploadDocument(
    file: File,
    category: DocumentCategory,
    options?: { appointmentId?: string; title?: string }
  ): Promise<MedicalDocumentDto> {
    const title = options?.title || file.name;

    // 1. Get short-lived presigned upload URL
    const presigned = await this.presignUpload({
      category,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
      appointmentId: options?.appointmentId,
      title,
    });

    // 2. Direct upload to S3 / Object Storage
    await this.uploadDirectToStorage(presigned.uploadUrl, file, presigned.headers);

    // 3. Confirm upload & persist metadata record in database
    return this.confirmUpload({
      category,
      s3Key: presigned.s3Key,
      title,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
      appointmentId: options?.appointmentId,
    });
  },

  async getDownloadUrl(documentId: string, inline = true): Promise<DownloadUrlResponse> {
    const res = await axiosInstance.get<{ success: boolean; data: DownloadUrlResponse }>(
      `/api/v1/documents/${documentId}/download-url`,
      { params: { inline } }
    );
    return res.data.data;
  },

  async getAppointmentDocuments(appointmentId: string): Promise<MedicalDocumentDto[]> {
    const res = await axiosInstance.get<{ success: boolean; data: MedicalDocumentDto[] }>(
      `/api/v1/documents/appointment/${appointmentId}`
    );
    return res.data.data;
  },

  async archiveDocument(documentId: string): Promise<void> {
    await axiosInstance.delete(`/api/v1/documents/${documentId}`);
  },

  async getDoctorCredentialUrl(professionalId: string): Promise<{ downloadUrl: string; expiresInSeconds: number }> {
    const res = await axiosInstance.get<{ success: boolean; data: { downloadUrl: string; expiresInSeconds: number } }>(
      `/api/v1/documents/credential/${professionalId}`
    );
    return res.data.data;
  },

  async getUserAvatarUrl(userId: string): Promise<{ avatarUrl: string; expiresInSeconds: number }> {
    const res = await axiosInstance.get<{ success: boolean; data: { avatarUrl: string; expiresInSeconds: number } }>(
      `/api/v1/documents/avatar/${userId}`
    );
    return res.data.data;
  },

  async deleteUserAvatar(): Promise<{ success: boolean; message: string }> {
    const res = await axiosInstance.delete<{ success: boolean; message: string }>(
      '/api/v1/documents/avatar'
    );
    return res.data;
  },
};
