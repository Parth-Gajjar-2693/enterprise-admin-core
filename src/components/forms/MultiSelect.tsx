import { useState, useRef, useEffect, useId } from 'react';
import { Check, ChevronDown, X, Search } from 'lucide-react';
import { FormField } from './FormField';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { SelectOption } from './SelectDropdown';

export interface MultiSelectProps {
  id?: string;
  options: SelectOption[];
  values: string[];
  onChange: (values: string[]) => void;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export function MultiSelect({
  id: customId,
  options,
  values = [],
  onChange,
  label,
  description,
  error,
  tooltip,
  placeholder = 'Select options...',
  required,
  disabled,
  className,
  wrapperClassName,
}: MultiSelectProps) {
  const generatedId = useId();
  const id = customId || generatedId;

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggleOption = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  const removeOption = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(values.filter((v) => v !== val));
  };

  const selectAll = () => {
    onChange(options.map((o) => o.value));
  };

  const clearAll = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange([]);
  };

  const multiSelectElement = (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Box */}
      <div
        id={id}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!disabled) setIsOpen(!isOpen);
          }
        }}
        className={cn(
          'flex min-h-9 w-full flex-wrap items-center justify-between gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1 text-xs transition-colors cursor-pointer',
          'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none',
          disabled && 'cursor-not-allowed bg-muted/50 opacity-60 pointer-events-none',
          error && 'border-destructive focus-visible:border-destructive',
          className
        )}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1">
          {values.length === 0 ? (
            <span className="text-muted-foreground select-none">{placeholder}</span>
          ) : (
            values.map((val) => {
              const opt = options.find((o) => o.value === val);
              const display = opt?.label || val;
              return (
                <Badge
                  key={val}
                  variant="secondary"
                  className="gap-1 pl-2 pr-1 py-0.5 text-[11px] font-normal"
                >
                  <span className="truncate max-w-[120px]">{display}</span>
                  {!disabled && (
                    <button
                      type="button"
                      onClick={(e) => removeOption(val, e)}
                      className="rounded-full p-0.5 hover:bg-muted-foreground/20 focus-visible:outline-none"
                      aria-label={`Remove ${display}`}
                    >
                      <X className="size-2.5" />
                    </button>
                  )}
                </Badge>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-1 text-muted-foreground">
          {values.length > 0 && !disabled && (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-full p-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none"
              aria-label="Clear all selections"
            >
              <X className="size-3" />
            </button>
          )}
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </div>
      </div>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-md ring-1 ring-foreground/10 animate-in fade-in-0 zoom-in-95">
          {/* Internal Search */}
          <div className="relative mb-1 flex items-center px-1">
            <Search className="absolute left-2.5 size-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search options..."
              className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              autoFocus
            />
          </div>

          {/* Quick Select Actions */}
          <div className="flex items-center justify-between border-b border-border/50 px-2 py-1 text-[11px] text-muted-foreground">
            <button
              type="button"
              onClick={selectAll}
              className="hover:text-foreground font-medium"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => clearAll()}
              className="hover:text-foreground"
            >
              Clear
            </button>
          </div>

          {/* Options List */}
          <div className="max-h-52 overflow-y-auto space-y-0.5 pt-1">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-muted-foreground">
                No matching options found.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = values.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => toggleOption(opt.value)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:bg-muted disabled:opacity-40 disabled:cursor-not-allowed',
                      isSelected && 'bg-primary/10 text-primary font-medium'
                    )}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="size-3.5 text-primary" />}
                  </button>
                );
              })
            )}
          </div>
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
        {multiSelectElement}
      </FormField>
    );
  }

  return multiSelectElement;
}
