import { Rows3, Rows4 } from 'lucide-react';
import { useTheme } from './useTheme';

export function DensityToggle({ className = '' }: { className?: string }) {
  const { density, setDensity } = useTheme();
  const isCompact = density === 'compact';

  return (
    <button
      type="button"
      onClick={() => setDensity(isCompact ? 'comfortable' : 'compact')}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
      aria-label={`Toggle density mode. Current: ${density}`}
      title={`Switch to ${isCompact ? 'comfortable' : 'compact'} density`}
    >
      {isCompact ? <Rows4 className="size-3.5" /> : <Rows3 className="size-3.5" />}
      <span className="capitalize">{density}</span>
    </button>
  );
}
