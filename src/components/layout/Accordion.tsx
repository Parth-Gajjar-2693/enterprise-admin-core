/**
 * Accordion — Semantic wrapper around Base UI accordion primitives.
 * Supports single or multi-panel expansion, icons, descriptions, and variants.
 *
 * Re-exports the low-level primitives as well so consumers can compose freely.
 */
import React from 'react';
import {
  Accordion as AccordionRoot,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

export interface AccordionPanelProps {
  /** Unique value for this panel */
  value: string;
  /** Panel heading text */
  title: string;
  /** Optional leading icon */
  icon?: React.ReactNode;
  /** Optional helper description shown below the title */
  description?: string;
  /** Panel body content */
  children: React.ReactNode;
  /** Whether this panel is disabled */
  disabled?: boolean;
}

export interface AppAccordionProps {
  panels: AccordionPanelProps[];
  /** 'single' allows only one open panel at a time; 'multiple' allows many */
  type?: 'single' | 'multiple';
  /** Default expanded panel value(s) */
  defaultValue?: string | string[];
  className?: string;
}

/**
 * AppAccordion — Declarative accordion component built on Base UI accordion primitives.
 */
export function AppAccordion({ panels, type = 'single', defaultValue, className }: AppAccordionProps) {
  const rootProps =
    type === 'single'
      ? {
          defaultValue: typeof defaultValue === 'string' ? defaultValue : defaultValue?.[0],
        }
      : {
          defaultValue: Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : [],
        };

  return (
    <AccordionRoot
      openMultiple={type === 'multiple'}
      {...rootProps}
      className={cn('w-full divide-y divide-border rounded-lg border border-border', className)}
    >
      {panels.map((panel) => (
        <AccordionItem
          key={panel.value}
          value={panel.value}
          disabled={panel.disabled}
          className="first:rounded-t-lg last:rounded-b-lg"
        >
          <AccordionTrigger className="px-4 py-3 hover:no-underline">
            <div className="flex items-start gap-2.5">
              {panel.icon && (
                <span className="mt-0.5 shrink-0 text-muted-foreground">{panel.icon}</span>
              )}
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">{panel.title}</p>
                {panel.description && (
                  <p className="text-xs text-muted-foreground">{panel.description}</p>
                )}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 pt-0 text-sm text-muted-foreground">
            {panel.children}
          </AccordionContent>
        </AccordionItem>
      ))}
    </AccordionRoot>
  );
}

// Re-export primitives for advanced composition
export { AccordionRoot, AccordionItem, AccordionTrigger, AccordionContent };
