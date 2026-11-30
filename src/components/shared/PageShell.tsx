import React from 'react';
import { cn } from '@/lib/utils';

export interface PageShellProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const MAX_WIDTH_MAP = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[1400px]',
  full: 'max-w-none',
};

/**
 * PageShell standardizes page padding, fluid or contained widths, and spacing across all views.
 */
export function PageShell({
  children,
  maxWidth = 'full',
  className,
  ...props
}: PageShellProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full space-y-6 px-4 py-6 sm:px-6 lg:px-8',
        MAX_WIDTH_MAP[maxWidth],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
