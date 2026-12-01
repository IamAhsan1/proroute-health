import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  UploadCloud,
  Trash2,
  AlertCircle,
  Loader2,
  FileSpreadsheet,
  Image as ImageIcon,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import {
  documentService,
  MedicalDocumentDto,
  DocumentCategory,
} from '../../../services/document.service';

interface AppointmentDocumentVaultProps {
  appointmentId: string;
  isReadOnly?: boolean;
}

export const AppointmentDocumentVault: React.FC<AppointmentDocumentVaultProps> = ({
  appointmentId,
  isReadOnly = false,
}) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('LAB_REPORT');
  const [docTitle, setDocTitle] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);

  // Fetch documents for this appointment
  const {
    data: documents = [],
    isLoading,
    isError,
    error,
  } = useQuery<MedicalDocumentDto[]>({
    queryKey: ['appointmentDocuments', appointmentId],
    queryFn: () => documentService.getAppointmentDocuments(appointmentId),
    enabled: !!appointmentId,
  });

  // Archive / delete mutation
  const deleteMutation = useMutation({
    mutationFn: (docId: string) => documentService.archiveDocument(docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointmentDocuments', appointmentId] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.error || 'Failed to remove document');
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // Client validation
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds the 10MB limit for medical documents.');
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Only PDF and image files (JPEG, PNG, WebP) are permitted.');
      return;
    }

    try {
      setUploadError(null);
      setIsUploading(true);
      setUploadProgressText('Preparing secure document upload...');

      const title = docTitle.trim() || file.name;
      setUploadProgressText('Uploading document to encrypted storage...');

      await documentService.uploadDocument(file, selectedCategory, {
        appointmentId,
        title,
      });

      setUploadProgressText(null);
      setDocTitle('');
      queryClient.invalidateQueries({ queryKey: ['appointmentDocuments', appointmentId] });
    } catch (err: any) {
      setUploadError(err.response?.data?.error || err.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgressText(null);
    }
  };

  const handleViewDocument = async (docId: string) => {
    try {
      const { downloadUrl } = await documentService.getDownloadUrl(docId, true);
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to open document. Link may be expired.');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getDocIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) {
      return <FileText className="w-5 h-5 text-red-500" />;
    }
    if (mimeType.includes('image')) {
      return <ImageIcon className="w-5 h-5 text-blue-500" />;
    }
    return <FileSpreadsheet className="w-5 h-5 text-emerald-500" />;
  };

  const getCategoryLabel = (cat: DocumentCategory) => {
    switch (cat) {
      case 'LAB_REPORT':
        return 'Lab Report';
      case 'PRESCRIPTION':
        return 'Prescription';
      case 'IMAGING_XRAY':
        return 'X-Ray / Scan';
      case 'OTHER':
      default:
        return 'Clinical Document';
    }
  };

  return (
    <div className="space-y-4 pt-3 border-t border-surface-container-highest/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider">
            Medical Documents & Records ({documents.length})
          </h4>
        </div>
        <span className="text-[10px] text-outline font-medium">100% Encrypted & Private</span>
      </div>

      {/* Upload Zone (if not read-only) */}
      {!isReadOnly && (
        <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-on-surface mb-1">
                Document Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as DocumentCategory)}
                className="w-full text-xs rounded-lg border border-surface-container-highest bg-surface p-2 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="LAB_REPORT">Lab Report</option>
                <option value="PRESCRIPTION">Prescription</option>
                <option value="IMAGING_XRAY">X-Ray / MRI / Ultrasound</option>
                <option value="OTHER">Other Clinical Record</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-on-surface mb-1">
                Optional Title
              </label>
              <input
                type="text"
                placeholder="e.g. CBC Blood Work Nov 2026"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full text-xs rounded-lg border border-surface-container-highest bg-surface p-2 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`border border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors ${
              isUploading
                ? 'bg-surface-container-low opacity-60 cursor-not-allowed'
                : 'hover:bg-primary/10 border-primary/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileUpload}
              disabled={isUploading}
            />
            {isUploading ? (
              <div className="flex items-center justify-center gap-2 text-xs text-primary font-semibold">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{uploadProgressText || 'Uploading...'}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-xs text-on-surface-variant">
                <UploadCloud className="w-5 h-5 text-primary mb-0.5" />
                <span className="font-semibold text-on-surface">Click to upload report or image</span>
                <span className="text-[10px] text-outline">PDF, JPG, PNG, WebP up to 10MB</span>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="flex items-center gap-1.5 text-xs text-error">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}

      {/* Document List */}
      {isLoading ? (
        <div className="flex items-center justify-center p-4 text-xs text-outline gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Loading attached medical documents...</span>
        </div>
      ) : isError ? (
        <div className="p-3 text-xs text-error bg-error/10 rounded-lg">
          Failed to load documents: {(error as any)?.message || 'Access denied'}
        </div>
      ) : documents.length === 0 ? (
        <div className="rounded-xl bg-surface-container-lowest border border-surface-container-highest/60 p-4 text-center text-xs text-on-surface-variant">
          No medical documents attached to this appointment yet.
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-lowest border border-surface-container-highest/60 hover:border-surface-container-highest transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-surface-container-low shrink-0">
                  {getDocIcon(doc.mimeType)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface truncate">{doc.title}</p>
                  <div className="flex items-center gap-2 text-[10px] text-outline">
                    <span className="font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                      {getCategoryLabel(doc.category)}
                    </span>
                    <span>•</span>
                    <span>{formatFileSize(doc.fileSize)}</span>
                    <span>•</span>
                    <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleViewDocument(doc.id)}
                  title="View Secure Document"
                  className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Remove "${doc.title}"?`)) {
                        deleteMutation.mutate(doc.id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    title="Delete Document"
                    className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
