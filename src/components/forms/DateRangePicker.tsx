import React, { useId } from 'react';
import { Calendar, ArrowRight, X } from 'lucide-react';
import { FormField } from './FormField';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;
}

export interface DateRangePickerProps {
  id?: string;
  value: DateRange;
  onChange: (range: DateRange) => void;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  required?: boolean;
  disabled?: boolean;
  presets?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export function DateRangePicker({
  id: customId,
  value,
  onChange,
  label,
  description,
  error,
  tooltip,
  required,
  disabled,
  presets = true,
  className,
  wrapperClassName,
}: DateRangePickerProps) {
  const generatedId = useId();
  const id = customId || generatedId;

  const applyPreset = (daysBack: number) => {
    const today = new Date();
    const start = subDays(today, daysBack);
    onChange({
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(today, 'yyyy-MM-dd'),
    });
  };

  const applyThisMonth = () => {
    const today = new Date();
    onChange({
      startDate: format(startOfMonth(today), 'yyyy-MM-dd'),
      endDate: format(endOfMonth(today), 'yyyy-MM-dd'),
    });
  };

  const clearRange = () => {
    onChange({ startDate: '', endDate: '' });
  };

  const hasRange = Boolean(value.startDate || value.endDate);

  const rangeElement = (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {/* Start Date */}
        <div className="relative flex-1">
          <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
          <input
            id={`${id}-start`}
            type="date"
            value={value.startDate}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, startDate: e.target.value })}
            className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Start date"
          />
        </div>

        <ArrowRight className="hidden sm:block size-3.5 text-muted-foreground shrink-0" />

        {/* End Date */}
        <div className="relative flex-1">
          <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
          <input
            id={`${id}-end`}
            type="date"
            value={value.endDate}
            min={value.startDate}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, endDate: e.target.value })}
            className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="End date"
          />
        </div>

        {hasRange && !disabled && (
          <button
            type="button"
            onClick={clearRange}
            className="self-center flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none"
            aria-label="Clear date range"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Quick Preset Buttons */}
      {presets && !disabled && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => applyPreset(0)}
            className="text-[11px] h-6 px-2"
          >
            Today
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => applyPreset(7)}
            className="text-[11px] h-6 px-2"
          >
            Last 7 Days
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => applyPreset(30)}
            className="text-[11px] h-6 px-2"
          >
            Last 30 Days
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={applyThisMonth}
            className="text-[11px] h-6 px-2"
          >
            This Month
          </Button>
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
        {rangeElement}
      </FormField>
    );
  }

  return rangeElement;
}
