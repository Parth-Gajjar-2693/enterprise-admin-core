import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CollapsiblePanelProps {
  /** Panel heading */
  title: string;
  /** Optional subtitle */
  description?: string;
  /** Leading icon in the header */
  icon?: React.ReactNode;
  /** Slot for right-side header actions (buttons, badges) */
  headerActions?: React.ReactNode;
  /** Panel body */
  children: React.ReactNode;
  /** Initial open state */
  defaultOpen?: boolean;
  /** Controlled open state */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Visual variant */
  variant?: 'default' | 'ghost' | 'filled';
  className?: string;
}

/**
 * CollapsiblePanel — A bordered content section with an animated toggle.
 * Supports controlled + uncontrolled modes, variant styling, and header actions.
 */
export function CollapsiblePanel({
  title,
  description,
  icon,
  headerActions,
  children,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  variant = 'default',
  className,
}: CollapsiblePanelProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const toggle = () => {
    const next = !isOpen;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-lg',
        variant === 'default' && 'border border-border bg-background',
        variant === 'ghost' && 'border border-transparent bg-muted/40',
        variant === 'filled' && 'border border-border bg-muted/20',
        className,
      )}
    >
      {/* Header */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        className={cn(
          'flex w-full items-center gap-2 px-4 py-3 text-left transition-colors',
          'hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
        )}
      >
        {icon && <span className="shrink-0 text-muted-foreground">{icon}</span>}

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{title}</p>
          {description && <p className="text-xs text-muted-foreground truncate">{description}</p>}
        </div>

        {headerActions && (
          <div
            className="flex items-center gap-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {headerActions}
          </div>
        )}

        <ChevronDown
          className={cn(
            'ml-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {/* Body with CSS transition */}
      <div
        className={cn(
          'grid transition-all duration-200 ease-in-out',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className={cn('border-t border-border px-4 py-4', !isOpen && 'invisible')}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
