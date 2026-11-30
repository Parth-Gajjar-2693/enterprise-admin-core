import { cn } from '@/lib/utils';

export interface SkipToContentProps {
  contentId?: string;
  className?: string;
  label?: string;
}

/**
 * Accessible Skip link for keyboard navigation (WCAG 2.4.1 Bypass Blocks).
 * Remains hidden until focused via Tab.
 */
export function SkipToContent({
  contentId = 'main-content',
  className,
  label = 'Skip to main content',
}: SkipToContentProps) {
  return (
    <a
      href={`#${contentId}`}
      className={cn(
        'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        className
      )}
    >
      {label}
    </a>
  );
}
