import React, { useState, forwardRef, useId } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { FormField } from './FormField';
import { cn } from '@/lib/utils';

export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  prefixIcon?: LucideIcon;
  suffixIcon?: LucideIcon;
  prefixText?: string;
  suffixText?: string;
  clearable?: boolean;
  onClear?: () => void;
  wrapperClassName?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      id: customId,
      label,
      description,
      error,
      tooltip,
      required,
      type = 'text',
      prefixIcon: PrefixIcon,
      suffixIcon: SuffixIcon,
      prefixText,
      suffixText,
      clearable,
      onClear,
      className,
      wrapperClassName,
      disabled,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = customId || generatedId;
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const computedType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const hasValue = value !== undefined && value !== '' && value !== null;

    const inputElement = (
      <div className="relative flex items-center w-full">
        {PrefixIcon && (
          <PrefixIcon
            className="absolute left-3 size-4 text-muted-foreground pointer-events-none shrink-0"
            aria-hidden="true"
          />
        )}

        {prefixText && (
          <span className="absolute left-3 text-xs text-muted-foreground select-none pointer-events-none">
            {prefixText}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          type={computedType}
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : description ? `${id}-description` : undefined
          }
          className={cn(
            'h-9 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground transition-colors outline-none',
            'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none',
            'disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60',
            error && 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30',
            PrefixIcon && 'pl-9',
            prefixText && 'pl-8',
            (SuffixIcon || isPassword || (clearable && hasValue)) && 'pr-9',
            suffixText && 'pr-12',
            className
          )}
          {...props}
        />

        {suffixText && (
          <span className="absolute right-3 text-xs text-muted-foreground select-none pointer-events-none">
            {suffixText}
          </span>
        )}

        {isPassword && !disabled && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2.5 flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        )}

        {!isPassword && clearable && hasValue && !disabled && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2.5 flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            aria-label="Clear field"
            tabIndex={-1}
          >
            <X className="size-3" />
          </button>
        )}

        {!isPassword && !clearable && SuffixIcon && (
          <SuffixIcon
            className="absolute right-3 size-4 text-muted-foreground pointer-events-none shrink-0"
            aria-hidden="true"
          />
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
          {inputElement}
        </FormField>
      );
    }

    return inputElement;
  }
);

TextInput.displayName = 'TextInput';
