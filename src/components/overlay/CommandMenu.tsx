import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
} from '@/components/ui/dialog';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { Search, CornerDownLeft } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CommandItemConfig {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  shortcut?: string;
  badge?: string;
  onSelect: () => void;
}

export interface CommandGroupConfig {
  group: string;
  items: CommandItemConfig[];
}

export interface CommandMenuProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  groups: CommandGroupConfig[];
  placeholder?: string;
  emptyText?: string;
  enableGlobalHotkey?: boolean; // Ctrl+K / Cmd+K
}

export function CommandMenu({
  open: controlledOpen,
  onOpenChange,
  groups,
  placeholder = 'Type a command or search...',
  emptyText = 'No commands found.',
  enableGlobalHotkey = true,
}: CommandMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (onOpenChange) {
      onOpenChange(next);
    } else {
      setInternalOpen(next);
    }
    if (!next) {
      setSearch('');
      setActiveIndex(0);
    }
  };

  // Global Ctrl+K / Cmd+K Hotkey Listener
  useEffect(() => {
    if (!enableGlobalHotkey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableGlobalHotkey, isOpen]);

  // Filter commands
  const filteredGroups = useMemo(() => {
    if (!search.trim()) return groups;
    const query = search.toLowerCase();

    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (item) =>
            item.label.toLowerCase().includes(query) ||
            item.description?.toLowerCase().includes(query)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, search]);

  const flatItems = useMemo(
    () => filteredGroups.flatMap((g) => g.items),
    [filteredGroups]
  );

  // Keyboard navigation within the palette
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = flatItems[activeIndex];
      if (current) {
        current.onSelect();
        setOpen(false);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Popup
          data-slot="command-menu-popup"
          className="fixed top-1/4 left-1/2 z-50 w-full max-w-xl -translate-x-1/2 rounded-xl border border-border bg-popover p-0 text-popover-foreground shadow-2xl ring-1 ring-foreground/10 outline-none animate-in fade-in-0 zoom-in-95"
        >
          {/* Search Header */}
          <div className="flex items-center border-b border-border/70 px-3.5 py-2.5">
            <Search className="mr-2.5 size-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="h-8 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              autoFocus
            />
            <kbd className="hidden sm:inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
              ESC
            </kbd>
          </div>

          {/* Commands List */}
          <div ref={listRef} className="max-h-80 overflow-y-auto p-2 space-y-3">
            {flatItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {emptyText}
              </div>
            ) : (
              (() => {
                let cumulativeIndex = 0;
                return filteredGroups.map((group) => (
                  <div key={group.group} className="space-y-1">
                    <div className="px-2 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                      {group.group}
                    </div>

                    {group.items.map((item) => {
                      const itemIndex = cumulativeIndex++;
                      const isSelected = itemIndex === activeIndex;
                      const IconComponent = item.icon;

                      return (
                        <div
                          key={item.id}
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setActiveIndex(itemIndex)}
                          onClick={() => {
                            item.onSelect();
                            setOpen(false);
                          }}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer select-none',
                            isSelected
                              ? 'bg-primary text-primary-foreground font-medium'
                              : 'text-foreground hover:bg-muted'
                          )}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            {IconComponent && (
                              <IconComponent
                                className={cn(
                                  'size-4 shrink-0',
                                  isSelected ? 'text-primary-foreground' : 'text-muted-foreground'
                                )}
                              />
                            )}
                            <div className="flex flex-col truncate">
                              <span className="truncate">{item.label}</span>
                              {item.description && (
                                <span
                                  className={cn(
                                    'text-[10px] truncate',
                                    isSelected
                                      ? 'text-primary-foreground/80'
                                      : 'text-muted-foreground'
                                  )}
                                >
                                  {item.description}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.badge && (
                              <span
                                className={cn(
                                  'rounded-full px-2 py-0.5 text-[10px]',
                                  isSelected
                                    ? 'bg-primary-foreground/20 text-primary-foreground'
                                    : 'bg-muted text-muted-foreground'
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                            {item.shortcut && (
                              <kbd
                                className={cn(
                                  'rounded px-1.5 py-0.5 text-[10px] font-mono',
                                  isSelected
                                    ? 'bg-primary-foreground/20 text-primary-foreground'
                                    : 'bg-muted text-muted-foreground'
                                )}
                              >
                                {item.shortcut}
                              </kbd>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ));
              })()
            )}
          </div>

          {/* Palette Footer Shortcuts */}
          <div className="flex items-center justify-between border-t border-border/70 bg-muted/30 px-3.5 py-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-muted px-1 font-mono text-[10px]">↑</kbd>
                <kbd className="rounded bg-muted px-1 font-mono text-[10px]">↓</kbd>
                <span>Navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <CornerDownLeft className="size-3" />
                <span>Select</span>
              </span>
            </div>
            <span className="text-[10px]">Press Esc to close</span>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
