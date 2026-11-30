import React from 'react';
import { cn } from '@/lib/utils';

export type ProgressVariant = 'default' | 'success' | 'warning' | 'destructive' | 'info';
export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number; // 0 to 100
  max?: number;
  indeterminate?: boolean;
  variant?: ProgressVariant;
  size?: ProgressSize;
  label?: React.ReactNode;
  showValue?: boolean;
  valueFormatter?: (val: number, max: number) => string;
  className?: string;
}

const SIZE_MAP: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

const VARIANT_BAR_MAP: Record<ProgressVariant, string> = {
  default: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  info: 'bg-info',
};

export function ProgressBar({
  value = 0,
  max = 100,
  indeterminate = false,
  variant = 'default',
  size = 'md',
  label,
  showValue = false,
  valueFormatter,
  className,
  ...props
}: ProgressBarProps) {
  const clampedValue = Math.min(Math.max(0, value), max);
  const percentage = Math.round((clampedValue / max) * 100);

  const displayValue = valueFormatter
    ? valueFormatter(clampedValue, max)
    : `${percentage}%`;

  return (
    <div className={cn('w-full space-y-1.5', className)} {...props}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs font-medium text-foreground select-none">
          {label && <span>{label}</span>}
          {showValue && !indeterminate && (
            <span className="font-mono text-[11px] text-muted-foreground ml-auto">
              {displayValue}
            </span>
          )}
        </div>
      )}

      {/* Progress Track */}
      <div
        role="progressbar"
        aria-valuenow={indeterminate ? undefined : clampedValue}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={typeof label === 'string' ? label : 'Progress'}
        className={cn(
          'relative w-full overflow-hidden rounded-full bg-muted',
          SIZE_MAP[size]
        )}
      >
        {indeterminate ? (
          <div
            className={cn(
              'h-full w-2/5 rounded-full animate-indeterminate-progress',
              VARIANT_BAR_MAP[variant]
            )}
          />
        ) : (
          <div
            style={{ width: `${percentage}%` }}
            className={cn(
              'h-full rounded-full transition-all duration-300 ease-out',
              VARIANT_BAR_MAP[variant]
            )}
          />
        )}
      </div>
    </div>
  );
}
