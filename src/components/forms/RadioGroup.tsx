import { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RadioOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name?: string;
  options: RadioOption[];
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

export function RadioGroup({
  name: customName,
  options,
  value,
  onChange,
  label,
  description,
  error,
  required,
  disabled,
  orientation = 'vertical',
  className,
}: RadioGroupProps) {
  const generatedName = useId();
  const name = customName || generatedName;

  return (
    <div
      role="radiogroup"
      aria-required={required}
      aria-invalid={Boolean(error)}
      className={cn('space-y-2', className)}
    >
      {label && (
        <div className="space-y-0.5">
          <div className="flex items-center gap-1 text-xs font-medium text-foreground">
            <span>{label}</span>
            {required && <span className="text-destructive font-bold">*</span>}
          </div>
          {description && (
            <p className="text-[11px] text-muted-foreground">{description}</p>
          )}
        </div>
      )}

      <div
        className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'
        )}
      >
        {options.map((opt) => {
          const isSelected = value === opt.value;
          const isDisabled = disabled || opt.disabled;
          const optId = `${name}-${opt.value}`;

          return (
            <div
              key={opt.value}
              onClick={() => !isDisabled && onChange(opt.value)}
              className={cn(
                'flex items-start gap-2.5 rounded-lg border border-border/70 p-2.5 transition-colors cursor-pointer select-none',
                isSelected && 'border-primary/50 bg-primary/5',
                isDisabled && 'cursor-not-allowed opacity-50 bg-muted/20'
              )}
            >
              <input
                type="radio"
                id={optId}
                name={name}
                value={opt.value}
                checked={isSelected}
                disabled={isDisabled}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />

              {/* Custom Radio Ring */}
              <div
                className={cn(
                  'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-input transition-all',
                  isSelected
                    ? 'border-primary ring-2 ring-primary/20 ring-offset-1 ring-offset-background'
                    : 'border-muted-foreground/40'
                )}
                aria-hidden="true"
              >
                {isSelected && (
                  <span className="size-2 rounded-full bg-primary" />
                )}
              </div>

              <div className="flex flex-col">
                <label
                  htmlFor={optId}
                  className={cn(
                    'text-xs font-medium text-foreground cursor-pointer',
                    isDisabled && 'cursor-not-allowed'
                  )}
                >
                  {opt.label}
                </label>
                {opt.description && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {opt.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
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
