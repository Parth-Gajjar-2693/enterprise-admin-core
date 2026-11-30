import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  href?: string;
  onClick?: () => void;
}

export interface SidebarNavSection {
  section?: string;
  items: SidebarNavItem[];
}

export interface SidebarProps {
  /** Logo / brand area */
  logo?: React.ReactNode;
  /** Navigation sections with optional group labels */
  navSections?: SidebarNavSection[];
  /** Currently active nav item id */
  activeId?: string;
  /** Collapsed (icon-only) mode */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Footer slot (e.g. user profile) */
  footer?: React.ReactNode;
  className?: string;
}

/**
 * Sidebar — Standalone configurable navigation sidebar.
 * Supports grouped nav sections, icon-only collapsed mode,
 * active state highlighting, and badge counts.
 */
export function Sidebar({
  logo,
  navSections = [],
  activeId,
  collapsed = false,
  onCollapsedChange,
  footer,
  className,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        'relative flex h-full flex-col border-r border-border bg-background transition-all duration-200',
        collapsed ? 'w-16' : 'w-60',
        className,
      )}
    >
      {/* Logo */}
      {logo && (
        <div
          className={cn(
            'flex h-14 shrink-0 items-center border-b border-border px-4',
            collapsed && 'justify-center px-0',
          )}
        >
          {logo}
        </div>
      )}

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto py-3">
        {navSections.map((section, si) => (
          <div key={si} className="mb-3">
            {section.section && !collapsed && (
              <p className="mb-1 px-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {section.section}
              </p>
            )}
            <ul className="space-y-0.5 px-2">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeId;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href ?? '#'}
                      title={collapsed ? item.label : undefined}
                      onClick={(e) => {
                        if (item.onClick) {
                          e.preventDefault();
                          item.onClick();
                        }
                      }}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                        collapsed && 'justify-center px-0',
                      )}
                    >
                      {Icon && <Icon className={cn('size-4 shrink-0', isActive && 'text-primary')} />}
                      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {!collapsed && item.badge !== undefined && (
                        <span
                          className={cn(
                            'ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground',
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer slot */}
      {footer && (
        <div className={cn('border-t border-border p-3', collapsed && 'flex justify-center')}>
          {footer}
        </div>
      )}

      {/* Collapse toggle */}
      {onCollapsedChange && (
        <Button
          variant="outline"
          size="icon"
          onClick={() => onCollapsedChange(!collapsed)}
          className="absolute -right-3.5 top-16 z-10 size-7 rounded-full shadow-sm"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
        </Button>
      )}
    </aside>
  );
}
