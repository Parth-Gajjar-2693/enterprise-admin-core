import React, { useId } from 'react';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { FormField } from './FormField';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

export interface DatePickerProps {
  id?: string;
  value?: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export function DatePicker({
  id: customId,
  value,
  onChange,
  label,
  description,
  error,
  tooltip,
  minDate,
  maxDate,
  placeholder = 'Select date...',
  required,
  disabled,
  clearable = true,
  className,
  wrapperClassName,
}: DatePickerProps) {
  const generatedId = useId();
  const id = customId || generatedId;

  const formattedDisplay = value
    ? (() => {
        try {
          return format(parseISO(value), 'PPP'); // e.g. "Apr 29, 2026"
        } catch {
          return value;
        }
      })()
    : '';

  const dateElement = (
    <div className="relative flex items-center w-full">
      <CalendarIcon
        className="absolute left-3 size-4 text-muted-foreground pointer-events-none shrink-0"
        aria-hidden="true"
      />

      <input
        id={id}
        type="date"
        value={value || ''}
        min={minDate}
        max={maxDate}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : description ? `${id}-description` : undefined
        }
        className={cn(
          'h-9 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-xs text-foreground transition-colors outline-none cursor-pointer',
          'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60',
          !value && 'text-muted-foreground',
          error && 'border-destructive focus-visible:border-destructive',
          className
        )}
      />

      {clearable && value && !disabled && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none"
          aria-label="Clear date"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  );

  if (label || description || error) {
    return (
      <FormField
        id={id}
        label={label}
        description={formattedDisplay ? `Selected: ${formattedDisplay}` : description}
        error={error}
        required={required}
        tooltip={tooltip}
        className={wrapperClassName}
      >
        {dateElement}
      </FormField>
    );
  }

  return dateElement;
}
