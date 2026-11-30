import React, { forwardRef, useId } from 'react';
import { FormField } from './FormField';
import { cn } from '@/lib/utils';

export interface TextareaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  showCount?: boolean;
  wrapperClassName?: string;
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  (
    {
      id: customId,
      label,
      description,
      error,
      tooltip,
      required,
      maxLength,
      showCount = false,
      rows = 3,
      value,
      className,
      wrapperClassName,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = customId || generatedId;
    const currentLength = typeof value === 'string' ? value.length : 0;

    const textareaElement = (
      <div className="relative w-full space-y-1">
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          value={value}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : description ? `${id}-description` : undefined
          }
          className={cn(
            'w-full min-h-[80px] rounded-lg border border-input bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground transition-colors outline-none resize-y',
            'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none',
            'disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60',
            error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30',
            className
          )}
          {...props}
        />

        {showCount && maxLength && (
          <div className="flex justify-end text-[10px] text-muted-foreground font-mono">
            <span>
              {currentLength} / {maxLength}
            </span>
          </div>
        )}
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
          {textareaElement}
        </FormField>
      );
    }

    return textareaElement;
  }
);

TextareaField.displayName = 'TextareaField';
