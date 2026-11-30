import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  badge?: string | number;
  disabled?: boolean;
}

export interface AppTabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  variant?: 'line' | 'pills' | 'segmented';
  className?: string;
}

export function AppTabs({
  tabs,
  value,
  onChange,
  variant = 'line',
  className,
}: AppTabsProps) {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={cn(
        'flex items-center overflow-x-auto no-scrollbar',
        variant === 'line' && 'border-b border-border space-x-6',
        variant === 'pills' && 'gap-2',
        variant === 'segmented' && 'rounded-lg bg-muted p-1 border border-border/40 gap-1',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = value === tab.id;
        const IconComponent = tab.icon;

        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={cn(
              'group inline-flex shrink-0 items-center gap-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40',
              variant === 'line' && [
                'border-b-2 py-3 px-1 -mb-px',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
              ],
              variant === 'pills' && [
                'rounded-lg px-3 py-1.5',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              ],
              variant === 'segmented' && [
                'rounded-md px-3 py-1 text-xs',
                isActive
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              ]
            )}
          >
            {IconComponent && (
              <IconComponent
                className={cn(
                  'size-4 shrink-0 transition-colors',
                  isActive ? 'text-current' : 'text-muted-foreground group-hover:text-foreground'
                )}
                aria-hidden="true"
              />
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 text-[10px] font-semibold transition-colors',
                  isActive
                    ? variant === 'pills'
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-primary/15 text-primary'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
