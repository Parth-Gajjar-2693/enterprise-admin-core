import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

/**
 * FormErrorSummary — Renders a banner listing all form-level errors.
 * Useful for multi-step forms or screen-reader accessibility.
 */
export function FormErrorSummary({ className }: { className?: string }) {
  const {
    formState: { errors, isSubmitted },
  } = useFormContext();

  const allErrors = collectErrors(errors);
  if (!isSubmitted || allErrors.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'rounded-lg border border-destructive/30 bg-destructive/5 p-4',
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
        <div>
          <p className="text-sm font-semibold text-destructive">
            Please fix {allErrors.length} error{allErrors.length > 1 ? 's' : ''} before submitting
          </p>
          <ul className="mt-1.5 list-inside list-disc space-y-0.5">
            {allErrors.map(({ path, message }) => (
              <li key={path} className="text-xs text-destructive/90">
                <strong>{humanizePath(path)}:</strong> {message}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function collectErrors(
  errors: Record<string, unknown>,
  prefix = '',
): { path: string; message: string }[] {
  const result: { path: string; message: string }[] = [];

  for (const key in errors) {
    const val = errors[key] as Record<string, unknown> | { message?: string } | undefined;
    if (!val) continue;
    const path = prefix ? `${prefix}.${key}` : key;

    if (typeof (val as { message?: string }).message === 'string') {
      result.push({ path, message: (val as { message: string }).message });
    } else if (typeof val === 'object') {
      result.push(...collectErrors(val as Record<string, unknown>, path));
    }
  }

  return result;
}

function humanizePath(path: string): string {
  return path
    .split('.')
    .map((part) =>
      part
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (s) => s.toUpperCase())
        .trim(),
    )
    .join(' › ');
}
