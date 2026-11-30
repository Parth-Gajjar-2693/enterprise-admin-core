import React, { useState } from 'react';
import {
  AlertOctagon,
  RefreshCw,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  code?: string | number;
  error?: Error | string;
  details?: string;
  onRetry?: () => void | Promise<void>;
  onBack?: () => void;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'An error occurred while processing your request. Please try again.',
  code,
  error,
  details,
  onRetry,
  onBack,
  action,
  compact = false,
  className,
}: ErrorStateProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const errorMessage =
    typeof error === 'string'
      ? error
      : error?.message || (details ? String(details) : undefined);

  const handleCopy = () => {
    if (errorMessage) {
      navigator.clipboard.writeText(errorMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRetry = async () => {
    if (!onRetry) return;
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5 text-center text-foreground transition-all',
        compact ? 'p-6' : 'p-8 sm:p-12',
        className
      )}
    >
      {/* Icon & Code Badge */}
      <div className="relative flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5">
        <AlertOctagon className="size-6" aria-hidden="true" />
      </div>

      {code && (
        <Badge
          variant="outline"
          className="mt-3 border-destructive/30 bg-background/50 font-mono text-[10px] text-destructive"
        >
          HTTP {code}
        </Badge>
      )}

      {/* Title & Description */}
      <h3
        className={cn(
          'font-semibold tracking-tight text-foreground',
          compact ? 'mt-2 text-sm' : 'mt-3 text-base sm:text-lg'
        )}
      >
        {title}
      </h3>

      {description && (
        <p className="mt-1.5 max-w-md text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {onRetry && (
          <Button
            size="sm"
            onClick={handleRetry}
            disabled={isRetrying}
            className="gap-1.5 text-xs"
          >
            <RefreshCw
              className={cn('size-3.5', isRetrying && 'animate-spin')}
              aria-hidden="true"
            />
            <span>{isRetrying ? 'Retrying...' : 'Try Again'}</span>
          </Button>
        )}

        {onBack && (
          <Button
            variant="outline"
            size="sm"
            onClick={onBack}
            className="gap-1.5 text-xs"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Go Back</span>
          </Button>
        )}

        {action}
      </div>

      {/* Expandable Technical Details (For Developers / Logs) */}
      {errorMessage && (
        <div className="mt-4 w-full max-w-lg">
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>{showDetails ? 'Hide error details' : 'Show technical details'}</span>
            {showDetails ? (
              <ChevronUp className="size-3" />
            ) : (
              <ChevronDown className="size-3" />
            )}
          </button>

          {showDetails && (
            <div className="mt-2 text-left rounded-lg border border-border/80 bg-background/80 p-3 text-[11px] font-mono text-muted-foreground shadow-2xs">
              <div className="flex items-center justify-between pb-1 border-b border-border/40 mb-1.5">
                <span className="text-[10px] uppercase font-semibold text-destructive">
                  Stack Trace / Diagnostic
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground"
                >
                  {copied ? (
                    <Check className="size-2.5 text-success" />
                  ) : (
                    <Copy className="size-2.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all text-[11px] leading-tight text-foreground/80">
                {errorMessage}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
