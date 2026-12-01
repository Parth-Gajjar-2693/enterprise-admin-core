import React from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/feedback/Spinner';
import { X, RotateCcw, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export interface FormActionsProps {
  onSubmit?: () => void;
  onCancel?: () => void;
  onReset?: () => void;
  isSubmitting?: boolean;
  submitText?: string;
  cancelText?: string;
  resetText?: string;
  submitIcon?: React.ReactNode;
  cancelIcon?: React.ReactNode;
  resetIcon?: React.ReactNode;
  submitVariant?: 'default' | 'secondary';
  align?: 'start' | 'center' | 'end' | 'between';
  disabled?: boolean;
  extraActions?: React.ReactNode;
  className?: string;
}

export function FormActions({
  onSubmit,
  onCancel,
  onReset,
  isSubmitting = false,
  submitText = 'Save Changes',
  cancelText = 'Cancel',
  resetText = 'Reset',
  submitIcon = <Save className="size-3.5" />,
  cancelIcon = <X className="size-3.5" />,
  resetIcon = <RotateCcw className="size-3.5" />,
  submitVariant = 'default',
  align = 'end',
  disabled = false,
  extraActions,
  className,
}: FormActionsProps) {
  const { t } = useTranslation();
  const alignClass = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
  }[align];

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3 pt-4 border-t border-border/60',
        alignClass,
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        {onReset && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            disabled={disabled || isSubmitting}
            className="gap-1.5 text-xs text-muted-foreground"
          >
            {resetIcon}
            <span>{t(resetText)}</span>
          </Button>
        )}

        {extraActions}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={disabled || isSubmitting}
            className="gap-1.5 text-xs"
          >
            {cancelIcon}
            <span>{t(cancelText)}</span>
          </Button>
        )}

        {onSubmit && (
          <Button
            type="submit"
            variant={submitVariant}
            size="sm"
            onClick={onSubmit}
            disabled={disabled || isSubmitting}
            className="gap-1.5 text-xs min-w-[100px]"
          >
            {isSubmitting ? (
              <>
                <Spinner size="xs" />
                <span>{t('Saving...')}</span>
              </>
            ) : (
              <>
                {submitIcon}
                <span>{t(submitText)}</span>
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
