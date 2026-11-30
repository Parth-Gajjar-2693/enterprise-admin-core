import React, { useId } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface SwitchFieldProps {
  id?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label: React.ReactNode;
  description?: string;
  error?: string;
  disabled?: boolean;
  size?: 'sm' | 'default';
  className?: string;
}

export function SwitchField({
  id: customId,
  checked,
  onCheckedChange,
  label,
  description,
  error,
  disabled,
  size = 'default',
  className,
}: SwitchFieldProps) {
  const generatedId = useId();
  const id = customId || generatedId;

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col select-none">
          <label
            htmlFor={id}
            className={cn(
              'text-xs font-medium text-foreground cursor-pointer',
              disabled && 'cursor-not-allowed opacity-60',
              error && 'text-destructive'
            )}
          >
            {label}
          </label>
          {description && !error && (
            <p id={`${id}-description`} className="text-[11px] text-muted-foreground mt-0.5">
              {description}
            </p>
          )}
        </div>

        <Switch
          id={id}
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          size={size}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : description ? `${id}-description` : undefined
          }
        />
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1 text-[11px] text-destructive font-medium"
        >
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
