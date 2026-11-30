import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { FormField } from './FormField';
import { cn } from '@/lib/utils';

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectDropdownProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'> {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  placeholder?: string;
  wrapperClassName?: string;
}

export function SelectDropdown({
  id: customId,
  options,
  value,
  onChange,
  label,
  description,
  error,
  tooltip,
  required,
  placeholder = 'Select an option...',
  className,
  wrapperClassName,
  disabled,
  ...props
}: SelectDropdownProps) {
  const generatedId = useId();
  const id = customId || generatedId;

  const selectElement = (
    <div className="relative flex items-center w-full">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : description ? `${id}-description` : undefined
        }
        className={cn(
          'h-9 w-full appearance-none rounded-lg border border-input bg-background pl-3 pr-8 py-1.5 text-xs text-foreground transition-colors outline-none cursor-pointer',
          'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60',
          !value && 'text-muted-foreground',
          error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30',
          className
        )}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>

      <ChevronDown
        className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );

  if (label || description || error) {
    return (
      <FormField
        id={id}
        label={label}
        description={description}
        error={error}
        required={required}
        tooltip={tooltip}
        className={wrapperClassName}
      >
        {selectElement}
      </FormField>
    );
  }

  return selectElement;
}
