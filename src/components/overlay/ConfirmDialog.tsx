import React from 'react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogMedia,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/feedback/Spinner';
import { AlertTriangle, Info, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export type ConfirmVariant = 'destructive' | 'default' | 'warning';

export interface ConfirmDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  isConfirming?: boolean;
  className?: string;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  confirmText = 'Continue',
  cancelText = 'Cancel',
  variant = 'default',
  onConfirm,
  onCancel,
  isConfirming = false,
  className,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const isDestructive = variant === 'destructive';
  const isWarning = variant === 'warning';

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger render={trigger as React.ReactElement} />}
      <AlertDialogContent className={cn('sm:max-w-md', className)}>
        <AlertDialogHeader>
          <AlertDialogMedia
            className={cn(
              isDestructive && 'bg-destructive/10 text-destructive',
              isWarning && 'bg-warning/15 text-warning-foreground',
              variant === 'default' && 'bg-primary/10 text-primary'
            )}
          >
            {isDestructive ? (
              <Trash2 className="size-5" />
            ) : isWarning ? (
              <AlertTriangle className="size-5" />
            ) : (
              <Info className="size-5" />
            )}
          </AlertDialogMedia>

          <AlertDialogTitle className="text-base font-semibold">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-muted-foreground">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel
            size="sm"
            onClick={onCancel}
            disabled={isConfirming}
          >
            {t(cancelText)}
          </AlertDialogCancel>

          <AlertDialogAction
            variant={isDestructive ? 'destructive' : 'default'}
            size="sm"
            onClick={async (e) => {
              e.preventDefault();
              await onConfirm();
              onOpenChange?.(false);
            }}
            disabled={isConfirming}
            className="gap-1.5"
          >
            {isConfirming ? (
              <>
                <Spinner size="xs" />
                <span>{t('Processing...')}</span>
              </>
            ) : (
              t(confirmText)
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
