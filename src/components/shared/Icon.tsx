import type { LucideIcon, LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_MAP: Record<IconSize, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export interface IconProps extends Omit<LucideProps, 'size'> {
  icon: LucideIcon;
  size?: IconSize | number;
  className?: string;
  label?: string; // Accessible label when icon conveys meaning without adjacent text
}

/**
 * Standardized Enterprise Icon Wrapper
 * Enforces uniform sizing, accessibility (aria-hidden or aria-label), and stroke consistency.
 */
export function Icon({
  icon: IconComponent,
  size = 'md',
  className,
  label,
  ...props
}: IconProps) {
  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size];

  if (label) {
    return (
      <span role="img" aria-label={label} className="inline-flex items-center justify-center">
        <IconComponent
          size={pixelSize}
          aria-hidden="true"
          className={cn('shrink-0', className)}
          {...props}
        />
      </span>
    );
  }

  return (
    <IconComponent
      size={pixelSize}
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    />
  );
}
