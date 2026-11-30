import React from 'react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuShortcut,
} from '@/components/ui/dropdown-menu';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DropdownItemConfig {
  id: string;
  label: string;
  icon?: LucideIcon;
  shortcut?: string;
  badge?: string | number;
  variant?: 'default' | 'destructive';
  disabled?: boolean;
  onClick?: () => void;
}

export interface DropdownGroupConfig {
  label?: string;
  items: DropdownItemConfig[];
}

export interface AppDropdownMenuProps {
  trigger: React.ReactElement;
  groups?: DropdownGroupConfig[];
  items?: DropdownItemConfig[];
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  contentWidth?: string;
}

export function AppDropdownMenu({
  trigger,
  groups,
  items,
  align = 'end',
  side = 'bottom',
  className,
  contentWidth = 'w-52',
}: AppDropdownMenuProps) {
  // Normalize items into groups if passed as flat items
  const resolvedGroups: DropdownGroupConfig[] = groups || (items ? [{ items }] : []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        align={align}
        side={side}
        className={cn(contentWidth, className)}
      >
        {resolvedGroups.map((group, groupIdx) => (
          <React.Fragment key={group.label || `group-${groupIdx}`}>
            {group.label && (
              <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {group.label}
              </DropdownMenuLabel>
            )}

            <DropdownMenuGroup>
              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isDestructive = item.variant === 'destructive';

                return (
                  <DropdownMenuItem
                    key={item.id}
                    disabled={item.disabled}
                    onClick={item.onClick}
                    className={cn(
                      'flex items-center gap-2 cursor-pointer text-xs',
                      isDestructive && 'text-destructive focus:bg-destructive/10 focus:text-destructive'
                    )}
                  >
                    {IconComponent && (
                      <IconComponent
                        className={cn(
                          'size-3.5 shrink-0',
                          isDestructive ? 'text-destructive' : 'text-muted-foreground'
                        )}
                        aria-hidden="true"
                      />
                    )}
                    <span className="flex-1 truncate">{item.label}</span>

                    {item.badge !== undefined && (
                      <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px] text-muted-foreground font-semibold">
                        {item.badge}
                      </span>
                    )}

                    {item.shortcut && (
                      <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>

            {groupIdx < resolvedGroups.length - 1 && <DropdownMenuSeparator />}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
