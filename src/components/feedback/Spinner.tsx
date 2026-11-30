import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VisuallyHidden } from '@/components/shared/VisuallyHidden';

export interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const SIZE_MAP = {
  xs: 'size-3.5',
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
};

export function Spinner({
  size = 'md',
  label = 'Loading content...',
  className,
}: SpinnerProps) {
  return (
    <div role="status" className="inline-flex items-center justify-center">
      <Loader2
        className={cn('animate-spin text-primary', SIZE_MAP[size], className)}
        aria-hidden="true"
      />
      <VisuallyHidden>{label}</VisuallyHidden>
    </div>
  );
}
