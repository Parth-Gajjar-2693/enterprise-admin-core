import React, { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface CheckboxFieldProps {
  id?: string;
  checked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label: React.ReactNode;
  description?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function CheckboxField({
  id: customId,
  checked,
  indeterminate,
  onCheckedChange,
  label,
  description,
  error,
  disabled,
  className,
}: CheckboxFieldProps) {
  const generatedId = useId();
  const id = customId || generatedId;

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-start gap-2.5">
        <Checkbox
          id={id}
          checked={checked}
          indeterminate={indeterminate}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : description ? `${id}-description` : undefined
          }
          className="mt-0.5"
        />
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
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1 text-[11px] text-destructive font-medium pl-6"
        >
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface CheckboxOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  options: CheckboxOption[];
  values: string[];
  onChange: (values: string[]) => void;
  label?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function CheckboxGroup({
  options,
  values = [],
  onChange,
  label,
  description,
  error,
  disabled,
  className,
}: CheckboxGroupProps) {
  const handleToggle = (val: string, checked: boolean) => {
    if (checked) {
      onChange([...values, val]);
    } else {
      onChange(values.filter((v) => v !== val));
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <div className="space-y-0.5">
          <span className="text-xs font-medium text-foreground">{label}</span>
          {description && (
            <p className="text-[11px] text-muted-foreground">{description}</p>
          )}
        </div>
      )}

      <div className="space-y-2 pl-0.5">
        {options.map((opt) => (
          <CheckboxField
            key={opt.value}
            checked={values.includes(opt.value)}
            disabled={disabled || opt.disabled}
            onCheckedChange={(checked) => handleToggle(opt.value, checked)}
            label={opt.label}
            description={opt.description}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-1 text-[11px] text-destructive font-medium">
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
