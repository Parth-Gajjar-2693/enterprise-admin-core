import React from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export type EntityStatus =
  | 'active'
  | 'inactive'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'draft'
  | 'archived'
  | (string & {});

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: EntityStatus;
  label?: string;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

interface StatusConfig {
  label: string;
  className: string;
  dotClassName: string;
}

const STATUS_CONFIGS: Record<string, StatusConfig> = {
  active: {
    label: 'Active',
    className: 'bg-success/15 text-success border-success/30 dark:bg-success/20',
    dotClassName: 'bg-success',
  },
  approved: {
    label: 'Approved',
    className: 'bg-success/15 text-success border-success/30 dark:bg-success/20',
    dotClassName: 'bg-success',
  },
  pending: {
    label: 'Pending',
    className: 'bg-warning/15 text-warning-foreground border-warning/30 dark:bg-warning/20',
    dotClassName: 'bg-warning-foreground',
  },
  inactive: {
    label: 'Inactive',
    className: 'bg-muted text-muted-foreground border-border',
    dotClassName: 'bg-muted-foreground',
  },
  draft: {
    label: 'Draft',
    className: 'bg-muted text-muted-foreground border-border',
    dotClassName: 'bg-muted-foreground',
  },
  archived: {
    label: 'Archived',
    className: 'bg-muted/80 text-muted-foreground/80 border-border/80',
    dotClassName: 'bg-muted-foreground/60',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-destructive/15 text-destructive border-destructive/30 dark:bg-destructive/20',
    dotClassName: 'bg-destructive',
  },
  suspended: {
    label: 'Suspended',
    className: 'bg-destructive/15 text-destructive border-destructive/30 dark:bg-destructive/20',
    dotClassName: 'bg-destructive',
  },
};

const DEFAULT_CONFIG: StatusConfig = {
  label: 'Unknown',
  className: 'bg-muted text-muted-foreground border-border',
  dotClassName: 'bg-muted-foreground',
};

export function StatusBadge({
  status,
  label,
  size = 'md',
  showDot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const { t } = useTranslation();
  const normalizedKey = status.toLowerCase();
  const config = STATUS_CONFIGS[normalizedKey] || {
    ...DEFAULT_CONFIG,
    label: status.charAt(0).toUpperCase() + status.slice(1),
  };

  const displayLabel = t(label || config.label);

  return (
    <span
      role="status"
      className={cn(
        'inline-flex items-center gap-1.5 font-medium border rounded-full select-none tracking-tight',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        config.className,
        className
      )}
      {...props}
    >
      {showDot && (
        <span
          className={cn(
            'rounded-full shrink-0',
            size === 'sm' ? 'size-1.5' : 'size-2',
            config.dotClassName
          )}
          aria-hidden="true"
        />
      )}
      <span>{displayLabel}</span>
    </span>
  );
}
