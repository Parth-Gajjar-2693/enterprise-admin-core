import React from 'react';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const SIZE_CLASSES: Record<DrawerSide, Record<DrawerSize, string>> = {
  right: {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-2xl',
    full: 'sm:max-w-full',
  },
  left: {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-2xl',
    full: 'sm:max-w-full',
  },
  top: {
    sm: 'max-h-64',
    md: 'max-h-96',
    lg: 'max-h-[70vh]',
    xl: 'max-h-[85vh]',
    full: 'max-h-screen',
  },
  bottom: {
    sm: 'max-h-64',
    md: 'max-h-96',
    lg: 'max-h-[70vh]',
    xl: 'max-h-[85vh]',
    full: 'max-h-screen',
  },
};

export interface DrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  side?: DrawerSide;
  size?: DrawerSize;
  children: React.ReactNode;
  footer?: React.ReactNode;
  showCloseButton?: boolean;
  className?: string;
  contentClassName?: string;
}

/**
 * Enterprise Drawer (Slide-out panel)
 * Ideal for edit forms, audit side-panels, details inspectors, and filter drawers.
 */
export function Drawer({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  side = 'right',
  size = 'md',
  children,
  footer,
  showCloseButton = true,
  className,
  contentClassName,
}: DrawerProps) {
  const sizeClass = SIZE_CLASSES[side][size];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger && <SheetTrigger render={trigger as React.ReactElement} />}
      <SheetContent
        side={side}
        showCloseButton={showCloseButton}
        className={cn('flex flex-col', sizeClass, className)}
      >
        {(title || description) && (
          <SheetHeader className="border-b border-border/60 pb-3">
            {title && (
              <SheetTitle className="text-base font-semibold">{title}</SheetTitle>
            )}
            {description && (
              <SheetDescription className="text-xs text-muted-foreground">
                {description}
              </SheetDescription>
            )}
          </SheetHeader>
        )}

        {/* Scrollable Content Area */}
        <div className={cn('flex-1 overflow-y-auto py-2 text-xs', contentClassName)}>
          {children}
        </div>

        {footer && (
          <SheetFooter className="border-t border-border/60 pt-3">
            {footer}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

export { SheetClose as DrawerClose };
