import React from 'react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { CollapsiblePanel } from '@/components/layout/CollapsiblePanel';

// ─── FormSection ──────────────────────────────────────────────────────────────

export interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  /** Show a divider line below the heading */
  divider?: boolean;
  /** Wrap in a CollapsiblePanel */
  collapsible?: boolean;
  defaultOpen?: boolean;
  icon?: React.ReactNode;
  /** Header-right slot (e.g. badge, action button) */
  headerActions?: React.ReactNode;
  className?: string;
}

/**
 * FormSection — Named section with optional divider, collapsible wrapper, and icon.
 * Use inside FormLayout to group related fields under a heading.
 */
export function FormSection({
  title,
  description,
  children,
  divider = true,
  collapsible = false,
  defaultOpen = true,
  icon,
  headerActions,
  className,
}: FormSectionProps) {
  const inner = (
    <div className={cn('space-y-4', className)}>
      {!collapsible && title && (
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {icon && <span className="shrink-0 text-muted-foreground">{icon}</span>}
              <div>
                <h3 className="text-sm font-semibold text-foreground leading-snug">{title}</h3>
                {description && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
                )}
              </div>
            </div>
            {headerActions && <div>{headerActions}</div>}
          </div>
          {divider && <Separator className="mt-3" />}
        </div>
      )}
      {children}
    </div>
  );

  if (collapsible) {
    return (
      <CollapsiblePanel
        title={title ?? ''}
        description={description}
        icon={icon}
        headerActions={headerActions}
        defaultOpen={defaultOpen}
      >
        <div className="space-y-4">{children}</div>
      </CollapsiblePanel>
    );
  }

  return inner;
}

// ─── FormGrid ─────────────────────────────────────────────────────────────────

export interface FormGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

const GRID_GAP: Record<string, string> = {
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
};

/**
 * FormGrid — Responsive CSS grid container for form fields.
 * Wraps fields into 1–4 columns with responsive breakpoints.
 */
export function FormGrid({ children, columns = 2, gap = 'md', className }: FormGridProps) {
  return (
    <div className={cn('grid', GRID_COLS[columns], GRID_GAP[gap], className)}>
      {children}
    </div>
  );
}

// ─── FormCol ──────────────────────────────────────────────────────────────────

export interface FormColProps {
  children: React.ReactNode;
  /** How many columns this item should span (must be ≤ parent FormGrid columns) */
  span?: 1 | 2 | 3 | 4;
  className?: string;
}

const COL_SPAN: Record<number, string> = {
  1: 'col-span-1',
  2: 'col-span-1 sm:col-span-2',
  3: 'col-span-1 sm:col-span-2 lg:col-span-3',
  4: 'col-span-full',
};

/**
 * FormCol — Column-span wrapper for use inside FormGrid.
 */
export function FormCol({ children, span = 1, className }: FormColProps) {
  return <div className={cn(COL_SPAN[span], className)}>{children}</div>;
}

// ─── FormLayout ───────────────────────────────────────────────────────────────

export type FormLayoutVariant = 'single' | 'two-column' | 'sidebar' | 'card';

export interface FormLayoutProps {
  children: React.ReactNode;
  /** Layout variant */
  variant?: FormLayoutVariant;
  className?: string;
}

/**
 * FormLayout — Top-level layout wrapper for complete forms.
 *
 * Variants:
 * - `single`      → Full-width single column (default)
 * - `two-column`  → 50/50 split with optional sidebar
 * - `sidebar`     → 1/3 info panel + 2/3 form
 * - `card`        → Wrapped in a card border with padding
 */
export function FormLayout({ children, variant = 'single', className }: FormLayoutProps) {
  const base = 'space-y-6';

  if (variant === 'card') {
    return (
      <div className={cn('rounded-xl border border-border bg-card p-6 shadow-xs', base, className)}>
        {children}
      </div>
    );
  }

  if (variant === 'two-column') {
    return (
      <div className={cn('grid grid-cols-1 gap-8 md:grid-cols-2', className)}>
        {children}
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className={cn('grid grid-cols-1 gap-8 md:grid-cols-[1fr_2fr]', className)}>
        {children}
      </div>
    );
  }

  // single
  return <div className={cn('w-full max-w-2xl', base, className)}>{children}</div>;
}

// ─── FormSidebarInfo ──────────────────────────────────────────────────────────

export interface FormSidebarInfoProps {
  title: string;
  description?: string;
  items?: { label: string; detail: string }[];
  children?: React.ReactNode;
  className?: string;
}

/**
 * FormSidebarInfo — Left-pane description card for sidebar layout forms.
 * Explains what the form is for and optionally lists key requirements.
 */
export function FormSidebarInfo({
  title,
  description,
  items,
  children,
  className,
}: FormSidebarInfoProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{description}</p>
        )}
      </div>
      {items?.length && (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.label} className="text-xs">
              <span className="font-medium text-foreground">{item.label}: </span>
              <span className="text-muted-foreground">{item.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
