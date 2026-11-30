import { Check } from 'lucide-react';
import { useTheme } from './useTheme';
import type { BrandPreset } from './tokens';

const BRANDS: { id: BrandPreset; name: string; color: string }[] = [
  { id: 'slate', name: 'Slate', color: 'bg-zinc-800 dark:bg-zinc-200' },
  { id: 'blue', name: 'Blue', color: 'bg-blue-600 dark:bg-blue-400' },
  { id: 'indigo', name: 'Indigo', color: 'bg-indigo-600 dark:bg-indigo-400' },
  { id: 'emerald', name: 'Emerald', color: 'bg-emerald-600 dark:bg-emerald-400' },
  { id: 'violet', name: 'Violet', color: 'bg-violet-600 dark:bg-violet-400' },
];

export function BrandSelector({ className = '' }: { className?: string }) {
  const { brand, setBrand } = useTheme();

  return (
    <div
      role="group"
      aria-label="Brand accent color picker"
      className={`inline-flex items-center gap-1.5 p-1 ${className}`}
    >
      {BRANDS.map((item) => {
        const isSelected = brand === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setBrand(item.id)}
            title={`Brand preset: ${item.name}`}
            aria-label={`Select ${item.name} theme`}
            aria-pressed={isSelected}
            className={`group relative flex size-7 items-center justify-center rounded-full border border-border/80 transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
            }`}
          >
            <span className={`size-5 rounded-full ${item.color}`} />
            {isSelected && (
              <Check className="absolute size-3 text-white dark:text-zinc-950" />
            )}
          </button>
        );
      })}
    </div>
  );
}
