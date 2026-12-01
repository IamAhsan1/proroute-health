import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { documentService } from '../services/document.service';

interface UserAvatarProps {
  userId?: string | null;
  avatarKey?: string | null;
  name?: string | null;
  className?: string;
  fallbackClassName?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  userId,
  avatarKey,
  name = 'User',
  className = 'w-7 h-7 rounded-lg border border-primary/30',
  fallbackClassName = '',
}) => {
  const isDirectUrl = Boolean(
    avatarKey && (avatarKey.startsWith('http://') || avatarKey.startsWith('https://'))
  );

  const { data: resolvedUrl } = useQuery<string | null>({
    queryKey: ['user-avatar-url', userId, avatarKey],
    queryFn: async () => {
      if (!userId || !avatarKey) return null;
      if (isDirectUrl) return avatarKey;
      try {
        const res = await documentService.getUserAvatarUrl(userId);
        return res.avatarUrl;
      } catch {
        return null;
      }
    },
    enabled: Boolean(userId && avatarKey),
    staleTime: 1000 * 60 * 30, // 30 minutes cache
    refetchOnWindowFocus: false,
  });

  const finalSrc = isDirectUrl ? avatarKey : resolvedUrl || undefined;

  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  return (
    <Avatar className={className}>
      {finalSrc && <AvatarImage src={finalSrc} alt={name || 'User Avatar'} />}
      <AvatarFallback className={fallbackClassName}>{initials}</AvatarFallback>
    </Avatar>
  );
};
