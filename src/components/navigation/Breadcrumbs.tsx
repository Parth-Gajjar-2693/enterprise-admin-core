import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: LucideIcon;
  onClick?: (e: React.MouseEvent) => void;
}

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  showHome?: boolean;
  separator?: React.ReactNode;
  className?: string;
}

export function Breadcrumbs({
  items,
  showHome = true,
  separator = <ChevronRight className="size-3.5 text-muted-foreground/60 shrink-0" aria-hidden="true" />,
  className,
  ...props
}: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center text-xs text-muted-foreground', className)} {...props}>
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {showHome && (
          <li className="inline-flex items-center">
            <a
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              aria-label="Home"
            >
              <Home className="size-3.5" aria-hidden="true" />
            </a>
          </li>
        )}

        {showHome && items.length > 0 && (
          <li aria-hidden="true" className="select-none">
            {separator}
          </li>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const IconComponent = item.icon;

          return (
            <React.Fragment key={`${item.label}-${index}`}>
              <li className="inline-flex items-center">
                {isLast ? (
                  <span
                    className="inline-flex items-center gap-1 font-medium text-foreground truncate max-w-[200px]"
                    aria-current="page"
                  >
                    {IconComponent && <IconComponent className="size-3.5 shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </span>
                ) : (
                  <a
                    href={item.href || '#'}
                    onClick={item.onClick}
                    className="inline-flex items-center gap-1 transition-colors hover:text-foreground truncate max-w-[150px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {IconComponent && <IconComponent className="size-3.5 shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </a>
                )}
              </li>

              {!isLast && (
                <li aria-hidden="true" className="select-none">
                  {separator}
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
