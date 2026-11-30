import { useState, useCallback } from 'react';
import { notify } from '@/components/feedback/Toast';

export type FormSubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

export interface UseFormSubmitOptions<TData> {
  /** The async function that performs the submission */
  onSubmit: (data: TData) => Promise<void> | void;
  /** Toast message on success */
  successMessage?: string;
  /** Toast message on error (fallback) */
  errorMessage?: string;
  /** Called after a successful submit */
  onSuccess?: () => void;
  /** Called after a failed submit */
  onError?: (err: unknown) => void;
  /** Reset status to idle after N ms on success */
  resetAfter?: number;
}

export interface UseFormSubmitReturn<TData> {
  status: FormSubmitStatus;
  isSubmitting: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: string | null;
  handleSubmit: (data: TData) => Promise<void>;
  reset: () => void;
}

/**
 * useFormSubmit — Encapsulates async form submission state machine.
 *
 * Manages: loading state, success/error toasts, error extraction,
 * and optional auto-reset after success.
 *
 * @example
 * const { handleSubmit, isSubmitting } = useFormSubmit({
 *   onSubmit: async (data) => { await api.createUser(data); },
 *   successMessage: 'User created!',
 * });
 */
export function useFormSubmit<TData>({
  onSubmit,
  successMessage = 'Saved successfully!',
  errorMessage,
  onSuccess,
  onError,
  resetAfter = 0,
}: UseFormSubmitOptions<TData>): UseFormSubmitReturn<TData> {
  const [status, setStatus] = useState<FormSubmitStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (data: TData) => {
      setStatus('submitting');
      setError(null);
      try {
        await onSubmit(data);
        setStatus('success');
        notify.success(successMessage);
        onSuccess?.();
        if (resetAfter > 0) {
          setTimeout(() => setStatus('idle'), resetAfter);
        }
      } catch (err: unknown) {
        const message =
          errorMessage ??
          (err instanceof Error ? err.message : (err as { message?: string })?.message) ??
          'An unexpected error occurred. Please try again.';
        setStatus('error');
        setError(message);
        notify.error('Submit failed', { description: message });
        onError?.(err);
      }
    },
    [onSubmit, successMessage, errorMessage, onSuccess, onError, resetAfter],
  );

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
  }, []);

  return {
    status,
    isSubmitting: status === 'submitting',
    isSuccess: status === 'success',
    isError: status === 'error',
    error,
    handleSubmit,
    reset,
  };
}
