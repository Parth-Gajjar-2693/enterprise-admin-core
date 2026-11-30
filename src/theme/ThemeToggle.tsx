import React from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from './useTheme';
import type { ThemeMode } from './types';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { mode, setMode } = useTheme();

  const options: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <Sun className="size-4" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="size-4" /> },
    { value: 'system', label: 'System', icon: <Monitor className="size-4" /> },
  ];

  return (
    <div
      role="group"
      aria-label="Theme mode switcher"
      className={`inline-flex items-center rounded-lg border border-border bg-muted/50 p-1 text-muted-foreground ${className}`}
    >
      {options.map((option) => {
        const isActive = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setMode(option.value)}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive
                ? 'bg-background text-foreground shadow-xs'
                : 'hover:text-foreground hover:bg-background/50'
            }`}
            aria-pressed={isActive}
            title={`Switch to ${option.label} theme`}
          >
            {option.icon}
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
