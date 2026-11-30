import React from 'react';
import { cn } from '@/lib/utils';

export type SplitRatio = '1/2' | '1/3' | '2/3' | '1/4' | '3/4' | 'auto';

export interface SplitLayoutProps {
  /** Left / primary panel content */
  left: React.ReactNode;
  /** Right / secondary panel content */
  right: React.ReactNode;
  /**
   * Column width ratio.
   * '1/2' → equal halves | '1/3' → 33/66 | '2/3' → 66/33
   * '1/4' → 25/75 | '3/4' → 75/25 | 'auto' → both columns auto
   */
  ratio?: SplitRatio;
  /** Gap between columns */
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  /** Stack vertically below this breakpoint */
  stackBelow?: 'sm' | 'md' | 'lg' | 'never';
  /** Reverse column order on desktop */
  reverse?: boolean;
  /** Whether to add a divider between columns */
  divider?: boolean;
  className?: string;
  leftClassName?: string;
  rightClassName?: string;
}

const GAP_MAP = {
  sm: 'gap-3',
  md: 'gap-4 sm:gap-6',
  lg: 'gap-6 sm:gap-8',
  xl: 'gap-8 sm:gap-12',
};

const STACK_MAP = {
  sm: 'flex-col sm:flex-row',
  md: 'flex-col md:flex-row',
  lg: 'flex-col lg:flex-row',
  never: 'flex-row',
};

const RATIO_LEFT: Record<SplitRatio, string> = {
  '1/2': 'flex-1',
  '1/3': 'w-full md:w-1/3',
  '2/3': 'w-full md:w-2/3',
  '1/4': 'w-full md:w-1/4',
  '3/4': 'w-full md:w-3/4',
  auto: 'flex-auto',
};

const RATIO_RIGHT: Record<SplitRatio, string> = {
  '1/2': 'flex-1',
  '1/3': 'w-full md:w-2/3',
  '2/3': 'w-full md:w-1/3',
  '1/4': 'w-full md:w-3/4',
  '3/4': 'w-full md:w-1/4',
  auto: 'flex-auto',
};

/**
 * SplitLayout — Side-by-side two-column layout with configurable ratios,
 * responsive stacking, optional divider, and column reversal.
 */
export function SplitLayout({
  left,
  right,
  ratio = '1/2',
  gap = 'md',
  stackBelow = 'md',
  reverse = false,
  divider = false,
  className,
  leftClassName,
  rightClassName,
}: SplitLayoutProps) {
  return (
    <div
      className={cn(
        'flex',
        STACK_MAP[stackBelow],
        GAP_MAP[gap],
        reverse && 'md:flex-row-reverse',
        className,
      )}
    >
      {/* Left panel */}
      <div className={cn('min-w-0', RATIO_LEFT[ratio], leftClassName)}>{left}</div>

      {/* Divider */}
      {divider && (
        <div
          className={cn(
            'shrink-0 bg-border',
            stackBelow !== 'never'
              ? 'h-px w-full md:h-auto md:w-px'
              : 'h-auto w-px',
          )}
        />
      )}

      {/* Right panel */}
      <div className={cn('min-w-0', RATIO_RIGHT[ratio], rightClassName)}>{right}</div>
    </div>
  );
}
