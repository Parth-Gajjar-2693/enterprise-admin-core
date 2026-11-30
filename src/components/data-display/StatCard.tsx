import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string | number;
    trend: 'up' | 'down' | 'neutral';
    label?: string; // e.g. "vs last month"
  };
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  change,
  icon: IconComponent,
  description,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs transition-all hover:border-border/80 hover:shadow-sm',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </span>
        {IconComponent && (
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
            <IconComponent className="size-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {value}
        </span>
      </div>

      {(change || description) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {change && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-xs',
                change.trend === 'up' && 'bg-success/15 text-success font-semibold',
                change.trend === 'down' && 'bg-destructive/15 text-destructive font-semibold',
                change.trend === 'neutral' && 'bg-muted text-muted-foreground'
              )}
            >
              {change.trend === 'up' && <TrendingUp className="size-3" />}
              {change.trend === 'down' && <TrendingDown className="size-3" />}
              {change.trend === 'neutral' && <Minus className="size-3" />}
              {change.value}
            </span>
          )}
          <span>{change?.label || description}</span>
        </div>
      )}
    </div>
  );
}
