import React from 'react';
import { X, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface BulkActionItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'outline' | 'destructive';
  onClick: () => void;
}

export interface BulkActionsProps {
  selectedCount: number;
  totalCount?: number;
  onClearSelection: () => void;
  actions?: BulkActionItem[];
  children?: React.ReactNode;
  className?: string;
}

export function BulkActions({
  selectedCount,
  onClearSelection,
  actions,
  children,
  className,
}: BulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      role="region"
      aria-label="Bulk actions toolbar"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2.5 text-xs text-foreground transition-all duration-200 animate-in fade-in-0 slide-in-from-top-1',
        className
      )}
    >
      <div className="flex items-center gap-2 font-medium">
        <CheckSquare className="size-4 text-primary" aria-hidden="true" />
        <span>
          <strong className="text-primary font-semibold">{selectedCount}</strong>{' '}
          {selectedCount === 1 ? 'record' : 'records'} selected
        </span>
        <Button
          variant="ghost"
          size="xs"
          onClick={onClearSelection}
          className="ml-2 h-6 gap-1 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <X className="size-3" />
          <span>Deselect all</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {actions?.map((action) => {
          const IconComponent = action.icon;
          return (
            <Button
              key={action.id}
              variant={action.variant || 'outline'}
              size="xs"
              onClick={action.onClick}
              className="gap-1.5 h-7 text-xs"
            >
              {IconComponent && <IconComponent className="size-3" />}
              <span>{action.label}</span>
            </Button>
          );
        })}
        {children}
      </div>
    </div>
  );
}
