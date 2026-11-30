import React from 'react';
import { cn } from '@/lib/utils';

export type ContainerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

export interface ResponsiveContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Max width breakpoint of the container */
  maxWidth?: ContainerSize;
  /** Horizontal padding scale */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Vertical padding scale */
  verticalPadding?: 'none' | 'sm' | 'md' | 'lg';
  /** Centre the container horizontally */
  centered?: boolean;
  className?: string;
}

const MAX_WIDTH_MAP: Record<ContainerSize, string> = {
  xs: 'max-w-sm',
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[1400px]',
  '2xl': 'max-w-[1600px]',
  full: 'max-w-none',
};

const H_PADDING_MAP = {
  none: 'px-0',
  sm: 'px-3 sm:px-4',
  md: 'px-4 sm:px-6',
  lg: 'px-4 sm:px-6 lg:px-8',
};

const V_PADDING_MAP = {
  none: 'py-0',
  sm: 'py-3',
  md: 'py-4 sm:py-6',
  lg: 'py-6 sm:py-10',
};

/**
 * ResponsiveContainer — Standardized page-width wrapper.
 * Handles max-width constraints, horizontal + vertical padding,
 * and centering for consistent cross-screen layouts.
 */
export function ResponsiveContainer({
  children,
  maxWidth = 'lg',
  padding = 'md',
  verticalPadding = 'md',
  centered = true,
  className,
  ...props
}: ResponsiveContainerProps) {
  return (
    <div
      className={cn(
        'w-full',
        centered && 'mx-auto',
        MAX_WIDTH_MAP[maxWidth],
        H_PADDING_MAP[padding],
        V_PADDING_MAP[verticalPadding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
