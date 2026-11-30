import React from 'react';
import { cn } from '@/lib/utils';

export interface WidgetCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

export function WidgetCard({
  title,
  subtitle,
  action,
  children,
  footer,
  className,
  contentClassName,
}: WidgetCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border border-border bg-card text-card-foreground shadow-xs',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </div>

      <div className={cn('flex-1 p-5', contentClassName)}>{children}</div>

      {footer && (
        <div className="border-t border-border/60 bg-muted/20 px-5 py-3 text-xs text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );
}
