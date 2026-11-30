import React from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface AppPopoverProps {
  trigger: React.ReactElement;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
  width?: string;
  className?: string;
}

export function AppPopover({
  trigger,
  title,
  description,
  children,
  align = 'center',
  side = 'bottom',
  width = 'w-72',
  className,
}: AppPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align={align}
        side={side}
        className={cn(width, 'p-3 text-xs', className)}
      >
        {(title || description) && (
          <PopoverHeader className="border-b border-border/50 pb-2 mb-2">
            {title && (
              <PopoverTitle className="font-semibold text-xs text-foreground">
                {title}
              </PopoverTitle>
            )}
            {description && (
              <PopoverDescription className="text-[11px] text-muted-foreground">
                {description}
              </PopoverDescription>
            )}
          </PopoverHeader>
        )}

        <div>{children}</div>
      </PopoverContent>
    </Popover>
  );
}
