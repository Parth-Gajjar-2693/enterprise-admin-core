import { useState, useRef, useEffect } from 'react';
import { Columns3, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ColumnItem {
  id: string;
  label: string;
  isVisible: boolean;
  canHide?: boolean;
}

export interface ColumnVisibilityProps {
  columns: ColumnItem[];
  onToggle: (columnId: string, isVisible: boolean) => void;
  className?: string;
}

export function ColumnVisibility({
  columns,
  onToggle,
  className,
}: ColumnVisibilityProps) {
  const [isOpen, setIsOpen] = useState(false);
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

  return (
    <div ref={containerRef} className={cn('relative inline-block text-left', className)}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-1.5 h-9"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Columns3 className="size-3.5 text-muted-foreground" />
        <span>Columns</span>
      </Button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1.5 w-48 rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-md ring-1 ring-foreground/10 animate-in fade-in-0 zoom-in-95">
          <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Toggle Columns
          </div>
          <div className="my-1 h-px bg-border/60" />
          <div className="max-h-60 overflow-y-auto space-y-0.5">
            {columns.map((col) => {
              const disabled = col.canHide === false;
              return (
                <button
                  key={col.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggle(col.id, !col.isVisible)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-40 disabled:cursor-not-allowed',
                    col.isVisible && 'font-medium'
                  )}
                >
                  <div
                    className={cn(
                      'flex size-4 items-center justify-center rounded-xs border border-primary/40',
                      col.isVisible ? 'bg-primary text-primary-foreground' : 'bg-transparent'
                    )}
                  >
                    {col.isVisible && <Check className="size-3" />}
                  </div>
                  <span className="truncate">{col.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
