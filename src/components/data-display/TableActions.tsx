import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Eye, Edit2, Trash2, Copy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export interface ActionItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  variant?: 'default' | 'destructive';
  onClick: () => void;
  disabled?: boolean;
}

export interface TableActionsProps {
  actions?: ActionItem[];
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  mode?: 'dropdown' | 'inline';
  className?: string;
}

export function TableActions({
  actions,
  onView,
  onEdit,
  onDelete,
  onDuplicate,
  mode = 'dropdown',
  className,
}: TableActionsProps) {
  const { t } = useTranslation();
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

  // Combine standard convenience handlers with custom actions
  const combinedActions: ActionItem[] = [
    ...(actions || []),
    ...(onView ? [{ id: 'view', label: 'View Details', icon: Eye, onClick: onView }] : []),
    ...(onEdit ? [{ id: 'edit', label: 'Edit Record', icon: Edit2, onClick: onEdit }] : []),
    ...(onDuplicate ? [{ id: 'duplicate', label: 'Duplicate', icon: Copy, onClick: onDuplicate }] : []),
    ...(onDelete
      ? [
          {
            id: 'delete',
            label: 'Delete Record',
            icon: Trash2,
            variant: 'destructive' as const,
            onClick: onDelete,
          },
        ]
      : []),
  ];

  if (combinedActions.length === 0) return null;

  if (mode === 'inline') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {combinedActions.map((action) => {
          const IconComponent = action.icon;
          return (
            <Button
              key={action.id}
              variant={action.variant === 'destructive' ? 'destructive' : 'ghost'}
              size="icon-xs"
              onClick={action.onClick}
              disabled={action.disabled}
              title={t(action.label)}
              aria-label={t(action.label)}
            >
              {IconComponent && <IconComponent className="size-3.5" />}
            </Button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn('relative inline-block text-left', className)}>
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t('Open actions menu')}
        aria-expanded={isOpen}
      >
        <MoreHorizontal className="size-4 text-muted-foreground" />
      </Button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1 w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 animate-in fade-in-0 zoom-in-95">
          {combinedActions.map((action) => {
            const IconComponent = action.icon;
            const isDestructive = action.variant === 'destructive';

            return (
              <button
                key={action.id}
                type="button"
                disabled={action.disabled}
                onClick={() => {
                  setIsOpen(false);
                  action.onClick();
                }}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-40 disabled:cursor-not-allowed',
                  isDestructive
                    ? 'text-destructive hover:bg-destructive/10'
                    : 'text-foreground hover:bg-muted'
                )}
              >
                {IconComponent && (
                  <IconComponent
                    className={cn('size-3.5 shrink-0', isDestructive ? 'text-destructive' : 'text-muted-foreground')}
                  />
                )}
                <span className="truncate">{t(action.label)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
