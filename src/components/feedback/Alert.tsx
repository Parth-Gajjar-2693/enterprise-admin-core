import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AlertVariant = 'default' | 'success' | 'warning' | 'destructive' | 'info';

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant;
  title?: React.ReactNode;
  children: React.ReactNode;
  icon?: LucideIcon;
  dismissible?: boolean;
  onDismiss?: () => void;
  action?: React.ReactNode;
  className?: string;
}
const VARIANT_CONFIGS: Record<
  AlertVariant,
  {
    containerClass: string;
    iconClass: string;
    defaultIcon: LucideIcon;
  }
> = {
  default: {
    containerClass: 'bg-muted/50 border-border text-foreground',
    iconClass: 'text-foreground',
    defaultIcon: Info,
  },
  info: {
    containerClass: 'bg-info/10 border-info/30 text-foreground dark:bg-info/15',
    iconClass: 'text-info',
    defaultIcon: Info,
  },
  success: {
    containerClass: 'bg-success/10 border-success/30 text-foreground dark:bg-success/15',
    iconClass: 'text-success',
    defaultIcon: CheckCircle2,
  },
  warning: {
    containerClass: 'bg-warning/10 border-warning/30 text-foreground dark:bg-warning/15',
    iconClass: 'text-warning-foreground',
    defaultIcon: AlertTriangle,
  },
  destructive: {
    containerClass: 'bg-destructive/10 border-destructive/30 text-foreground dark:bg-destructive/15',
    iconClass: 'text-destructive',
    defaultIcon: AlertCircle,
  },
};

export function Alert({
  variant = 'default',
  title,
  children,
  icon,
  dismissible = false,
  onDismiss,
  action,
  className,
  ...props
}: AlertProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  const config = VARIANT_CONFIGS[variant];
  const IconComponent = icon || config.defaultIcon;

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  const isAssertive = variant === 'destructive' || variant === 'warning';

  return (
    <div
      role={isAssertive ? 'alert' : 'status'}
      aria-live={isAssertive ? 'assertive' : 'polite'}
      className={cn(
        'relative flex items-start gap-3 rounded-xl border p-4 text-xs shadow-2xs transition-all',
        config.containerClass,
        className
      )}
      {...props}
    >
      <IconComponent
        className={cn('size-4 shrink-0 mt-0.5', config.iconClass)}
        aria-hidden="true"
      />

      <div className="flex-1 space-y-1">
        {title && (
          <h4 className="font-semibold text-xs text-foreground tracking-tight">
            {title}
          </h4>
        )}
        <div className="text-muted-foreground text-[11px] leading-relaxed">
          {children}
        </div>

        {action && <div className="pt-2">{action}</div>}
      </div>

      {dismissible && (
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          aria-label="Dismiss alert"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
