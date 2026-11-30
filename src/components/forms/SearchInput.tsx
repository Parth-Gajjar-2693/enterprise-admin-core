import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  debounceMs?: number;
  isLoading?: boolean;
  onClear?: () => void;
  className?: string;
  placeholder?: string;
}

export function SearchInput({
  value: controlledValue,
  defaultValue = '',
  onChange,
  onSearch,
  debounceMs = 300,
  isLoading = false,
  onClear,
  className,
  placeholder = 'Search records...',
  ...props
}: SearchInputProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);

  const inputRef = useRef<HTMLInputElement>(null);

  // Support both controlled and uncontrolled usage
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const debouncedValue = useDebounce(currentValue, debounceMs);

  // Trigger debounced search callback
  useEffect(() => {
    onSearch?.(debouncedValue);
  }, [debouncedValue, onSearch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;

    if (!isControlled) {
      setInternalValue(next);
    }

    onChange?.(next);
  };

  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }

    onChange?.('');
    onClear?.();

    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClear();
    }
  };

  return (
    <div className={cn('relative flex items-center w-full max-w-sm', className)}>
      <Search
        className="absolute left-3 size-4 text-muted-foreground pointer-events-none shrink-0"
        aria-hidden="true"
      />

      <input
        ref={inputRef}
        type="text"
        value={currentValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        {...props}
      />

      <div className="absolute right-2.5 flex items-center gap-1">
        {isLoading && (
          <Loader2
            className="size-3.5 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        )}

        {currentValue && !isLoading && (
          <button
            type="button"
            onClick={handleClear}
            className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            aria-label="Clear search"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}