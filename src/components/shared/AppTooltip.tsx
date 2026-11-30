import React from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export interface AppTooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  delay?: number;
  className?: string;
}

/**
 * Enterprise Tooltip wrapper providing a clean declarative API.
 * Uses Base UI `render` prop to avoid nested <button> tags.
 */
export function AppTooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  delay = 200,
  className,
}: AppTooltipProps) {
  if (!content) return children;

  return (
    <TooltipProvider delay={delay}>
      <Tooltip>
        <TooltipTrigger render={children} />
        <TooltipContent side={side} align={align} className={className}>
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
