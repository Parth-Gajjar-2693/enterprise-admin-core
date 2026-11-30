import React from 'react';
import { AlertCircle, HelpCircle } from 'lucide-react';
import { AppTooltip } from '@/components/shared/AppTooltip';
import { cn } from '@/lib/utils';

export interface FormFieldProps {
  id?: string;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  required?: boolean;
  tooltip?: string;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
}

export function FormField({
  id,
  label,
  description,
  error,
  required,
  tooltip,
  children,
  className,
  labelClassName,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5 w-full', className)}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className={cn(
              'flex items-center gap-1.5 text-xs font-medium text-foreground select-none',
              error && 'text-destructive',
              labelClassName
            )}
          >
            <span>{label}</span>
            {required && (
              <span className="text-destructive font-bold" aria-hidden="true">
                *
              </span>
            )}
            {tooltip && (
              <AppTooltip content={tooltip} side="top">
                <span className="cursor-help text-muted-foreground hover:text-foreground">
                  <HelpCircle className="size-3.5" aria-hidden="true" />
                </span>
              </AppTooltip>
            )}
          </label>
        </div>
      )}

      {children}

      {description && !error && (
        <p id={id ? `${id}-description` : undefined} className="text-[11px] text-muted-foreground">
          {description}
        </p>
      )}

      {error && (
        <p
          id={id ? `${id}-error` : undefined}
          role="alert"
          className="flex items-center gap-1 text-[11px] text-destructive font-medium animate-in fade-in-0"
        >
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
