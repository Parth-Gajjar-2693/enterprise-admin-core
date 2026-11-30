import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner';
import { useTheme } from '@/theme';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, Loader2 } from 'lucide-react';

export type ToastPosition =
  | 'top-left'
  | 'top-right'
  | 'top-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'bottom-center';

export interface ToasterProps {
  position?: ToastPosition;
  richColors?: boolean;
  expand?: boolean;
  closeButton?: boolean;
  className?: string;
}

/**
 * Enterprise Toaster Root Provider
 * Syncs automatically with active theme mode (light/dark) and design tokens.
 */
export function Toaster({
  position = 'top-right',
  richColors = true,
  expand = false,
  closeButton = true,
  className,
}: ToasterProps) {
  const { resolvedMode } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedMode}
      position={position}
      richColors={richColors}
      expand={expand}
      closeButton={closeButton}
      className={className}
      toastOptions={{
        classNames: {
          toast:
            'group font-sans border-border bg-popover text-popover-foreground shadow-lg rounded-xl text-xs py-3 px-4',
          description: 'text-muted-foreground text-[11px] mt-0.5',
          actionButton: 'bg-primary text-primary-foreground text-xs font-medium rounded-md px-2.5 py-1',
          cancelButton: 'bg-muted text-muted-foreground text-xs font-medium rounded-md px-2.5 py-1',
          closeButton: 'bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground',
          success: 'text-success-foreground',
          error: 'text-destructive-foreground',
          warning: 'text-warning-foreground',
          info: 'text-info-foreground',
        },
      }}
    />
  );
}

export interface ToastOptions {
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  cancel?: {
    label: string;
    onClick: () => void;
  };
  onDismiss?: () => void;
}

/**
 * Standardized typed toast helper with enterprise status variants
 */
export const notify = {
  success: (title: string, options?: ToastOptions) => {
    return sonnerToast.success(title, {
      ...options,
      icon: <CheckCircle2 className="size-4 text-success" />,
    });
  },

  error: (title: string, options?: ToastOptions) => {
    return sonnerToast.error(title, {
      ...options,
      icon: <AlertCircle className="size-4 text-destructive" />,
    });
  },

  warning: (title: string, options?: ToastOptions) => {
    return sonnerToast.warning(title, {
      ...options,
      icon: <AlertTriangle className="size-4 text-warning" />,
    });
  },

  info: (title: string, options?: ToastOptions) => {
    return sonnerToast.info(title, {
      ...options,
      icon: <Info className="size-4 text-info" />,
    });
  },

  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    }
  ) => {
    return sonnerToast.promise(promise, {
      ...messages,
      loading: (
        <span className="flex items-center gap-2">
          <Loader2 className="size-3.5 animate-spin text-primary" />
          <span>{messages.loading}</span>
        </span>
      ),
    });
  },

  dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
};

export { sonnerToast as toast };
