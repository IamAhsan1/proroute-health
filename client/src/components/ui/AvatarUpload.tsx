import React, { useState, useRef, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './avatar';
import { documentService } from '../../services/document.service';

interface AvatarUploadProps {
  userId: string;
  name?: string;
  currentAvatarUrl?: string | null;
  onAvatarUpdated?: (newUrl: string) => void;
  className?: string;
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({
  userId,
  name = 'User',
  currentAvatarUrl,
  onAvatarUpdated,
  className = '',
}) => {
  const queryClient = useQueryClient();
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute initials
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  useEffect(() => {
    let isMounted = true;

    async function resolveAvatar() {
      if (!currentAvatarUrl) {
        setAvatarSrc(null);
        return;
      }

      // If it's a full URL (like Google photo), use as-is
      if (currentAvatarUrl.startsWith('http://') || currentAvatarUrl.startsWith('https://')) {
        setAvatarSrc(currentAvatarUrl);
        return;
      }

      // Otherwise fetch presigned URL for secure S3 avatar
      try {
        const { avatarUrl } = await documentService.getUserAvatarUrl(userId);
        if (isMounted) {
          setAvatarSrc(avatarUrl);
        }
      } catch (err) {
        // Fallback to initials if expired or inaccessible
        if (isMounted) setAvatarSrc(null);
      }
    }

    resolveAvatar();

    return () => {
      isMounted = false;
    };
  }, [currentAvatarUrl, userId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Profile image must be less than 2MB.');
      return;
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.type)) {
      setError('Only JPEG, PNG, and WebP images are allowed.');
      return;
    }

    try {
      setError(null);
      setIsUploading(true);

      const doc = await documentService.uploadDocument(file, 'AVATAR', {
        title: `${name} Avatar`,
      });

      // Fetch fresh view URL for immediate display
      const { avatarUrl } = await documentService.getUserAvatarUrl(userId);
      setAvatarSrc(avatarUrl);
      onAvatarUpdated?.(doc.s3Key);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to upload profile photo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAvatar = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUploading || isDeleting) return;

    try {
      setError(null);
      setIsDeleting(true);
      await documentService.deleteUserAvatar();
      setAvatarSrc(null);
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['user-avatar-url', userId] });
      onAvatarUpdated?.('');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to remove profile photo');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="relative group cursor-pointer" onClick={() => !isUploading && !isDeleting && fileInputRef.current?.click()}>
        <Avatar className="w-24 h-24 rounded-2xl border-2 border-primary/20 shadow-md transition-transform group-hover:scale-[1.02]">
          {avatarSrc ? (
            <AvatarImage src={avatarSrc} alt={name} className="object-cover" />
          ) : null}
          <AvatarFallback className="rounded-2xl text-xl font-bold bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>

        {/* Hover / Upload overlay */}
        <div
          className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center bg-black/50 text-white transition-opacity ${
            isUploading || isDeleting ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {isUploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-white" />
          ) : isDeleting ? (
            <Loader2 className="w-6 h-6 animate-spin text-white" />
          ) : (
            <>
              <Camera className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-semibold">Change</span>
            </>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
          disabled={isUploading || isDeleting}
        />
      </div>

      {avatarSrc && (
        <button
          type="button"
          onClick={handleDeleteAvatar}
          disabled={isUploading || isDeleting}
          className="inline-flex items-center gap-1.5 text-xs text-error hover:text-error/80 hover:underline pt-0.5 transition-colors focus:outline-none disabled:opacity-50 cursor-pointer font-medium"
          title="Remove profile photo"
        >
          {isDeleting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Removing...</span>
            </>
          ) : (
            <>
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Photo</span>
            </>
          )}
        </button>
      )}

      {error && <span className="text-[11px] text-error text-center">{error}</span>}
    </div>
  );
};
