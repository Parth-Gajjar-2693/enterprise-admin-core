import { useState } from 'react';
import { cn } from '@/lib/utils';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type UserPresence = 'online' | 'offline' | 'busy' | 'away';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  presence?: UserPresence;
  className?: string;
}

const SIZE_STYLES: Record<AvatarSize, { container: string; text: string; dot: string }> = {
  xs: { container: 'size-6', text: 'text-[10px]', dot: 'size-1.5' },
  sm: { container: 'size-8', text: 'text-xs', dot: 'size-2' },
  md: { container: 'size-10', text: 'text-sm', dot: 'size-2.5' },
  lg: { container: 'size-12', text: 'text-base', dot: 'size-3' },
  xl: { container: 'size-16', text: 'text-lg', dot: 'size-3.5' },
};

const PRESENCE_COLORS: Record<UserPresence, string> = {
  online: 'bg-success ring-background',
  offline: 'bg-muted-foreground ring-background',
  busy: 'bg-destructive ring-background',
  away: 'bg-warning ring-background',
};

function getInitials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  src,
  alt,
  name,
  size = 'md',
  presence,
  className,
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = useState(false);
  const sizeConfig = SIZE_STYLES[size];
  const initials = getInitials(name);
  const accessibleLabel = alt || name || 'User avatar';

  return (
    <div
      role="img"
      aria-label={accessibleLabel}
      className={cn('relative inline-flex shrink-0 select-none items-center justify-center', className)}
      {...props}
    >
      <div
        className={cn(
          'flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-border bg-muted font-medium text-muted-foreground shadow-2xs',
          sizeConfig.container,
          sizeConfig.text
        )}
      >
        {src && !imageError ? (
          <img
            src={src}
            alt={accessibleLabel}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>

      {presence && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full ring-2',
            sizeConfig.dot,
            PRESENCE_COLORS[presence]
          )}
          aria-label={`Status: ${presence}`}
        />
      )}
    </div>
  );
}
