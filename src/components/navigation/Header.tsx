import React from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface HeaderNavItem {
  id: string;
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

export interface HeaderProps {
  /** Brand logo or wordmark node */
  logo?: React.ReactNode;
  /** Horizontal nav links shown in center/left */
  navItems?: HeaderNavItem[];
  /** Slot for right-side actions (ThemeToggle, Avatar, Buttons, etc.) */
  actions?: React.ReactNode;
  /** Sticky positioning */
  sticky?: boolean;
  /** Additional class names */
  className?: string;
  /** Whether the mobile drawer is open (controlled externally) */
  mobileOpen?: boolean;
  onMobileToggle?: () => void;
}

/**
 * Header — Reusable application-level top bar.
 * Accepts a logo slot, horizontal nav links, and an actions slot.
 * Becomes a hamburger-triggered mobile drawer on small screens.
 */
export function Header({
  logo,
  navItems = [],
  actions,
  sticky = true,
  className,
  mobileOpen = false,
  onMobileToggle,
}: HeaderProps) {
  return (
    <header
      className={cn(
        'z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
        sticky && 'sticky top-0',
        className,
      )}
    >
      <div className="mx-auto flex h-14 max-w-screen-xl items-center gap-4 px-4 sm:px-6">
        {/* Logo */}
        {logo && <div className="shrink-0">{logo}</div>}

        {/* Desktop nav links */}
        {navItems.length > 0 && (
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href ?? '#'}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  item.active
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Actions slot */}
        {actions && <div className="flex items-center gap-2">{actions}</div>}

        {/* Mobile hamburger */}
        {navItems.length > 0 && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onMobileToggle}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        )}
      </div>

      {/* Mobile nav drawer */}
      {mobileOpen && navItems.length > 0 && (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href ?? '#'}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                  onMobileToggle?.();
                }}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  item.active
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
