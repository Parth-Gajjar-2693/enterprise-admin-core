import { Filter, X, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterField {
  id: string;
  label: string;
  type: 'select' | 'text' | 'date';
  options?: FilterOption[];
  placeholder?: string;
}

export interface AdvancedFiltersProps {
  fields: FilterField[];
  values: Record<string, string>;
  onChange: (fieldId: string, value: string) => void;
  onReset: () => void;
  className?: string;
}

export function AdvancedFilters({
  fields,
  values,
  onChange,
  onReset,
  className,
}: AdvancedFiltersProps) {
  const activeCount = Object.values(values).filter(Boolean).length;

  return (
    <div className={cn('space-y-3', className)}>
      {/* Filter Inputs Grid */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Filter className="size-3.5" />
          <span>Filters:</span>
        </div>

        {fields.map((field) => {
          if (field.type === 'select') {
            return (
              <select
                key={field.id}
                value={values[field.id] || ''}
                onChange={(e) => onChange(field.id, e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
                aria-label={field.label}
              >
                <option value="">{field.placeholder || `All ${field.label}`}</option>
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            );
          }

          if (field.type === 'date') {
            return (
              <input
                key={field.id}
                type="date"
                value={values[field.id] || ''}
                onChange={(e) => onChange(field.id, e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
                aria-label={field.label}
              />
            );
          }

          return (
            <input
              key={field.id}
              type="text"
              value={values[field.id] || ''}
              onChange={(e) => onChange(field.id, e.target.value)}
              placeholder={field.placeholder || field.label}
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
              aria-label={field.label}
            />
          );
        })}

        {activeCount > 0 && (
          <Button
            variant="ghost"
            size="xs"
            onClick={onReset}
            className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            <span>Clear filters ({activeCount})</span>
          </Button>
        )}
      </div>

      {/* Active Filter Pills */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-muted-foreground">Active:</span>
          {Object.entries(values).map(([key, val]) => {
            if (!val) return null;
            const field = fields.find((f) => f.id === key);
            const label = field?.options?.find((o) => o.value === val)?.label || val;

            return (
              <Badge
                key={key}
                variant="secondary"
                className="gap-1 pl-2 pr-1 py-0.5 text-[11px] font-normal"
              >
                <span className="text-muted-foreground">{field?.label || key}:</span>
                <span className="font-medium text-foreground">{label}</span>
                <button
                  type="button"
                  onClick={() => onChange(key, '')}
                  className="rounded-full p-0.5 hover:bg-muted-foreground/20 focus-visible:outline-none"
                  aria-label={`Remove ${field?.label || key} filter`}
                >
                  <X className="size-2.5" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
