import { isRejectedWithValue, type Middleware } from '@reduxjs/toolkit';
import { notify } from '@/components/feedback/Toast';

export interface SerializedApiError {
  status?: number | string;
  data?: {
    message?: string;
    errors?: Record<string, string[]>;
    code?: string;
  };
  message?: string;
}

/**
 * Global RTK Query and Thunk Error Interceptor.
 * Normalizes error messages and presents uniform user feedback via toast notifications.
 */
export const rtkErrorMiddleware: Middleware = () => (next) => (action) => {
  if (isRejectedWithValue(action)) {
    const payload = action.payload as SerializedApiError | undefined;
    let errorMessage = 'An unexpected error occurred. Please try again.';

    if (payload?.data?.message) {
      errorMessage = payload.data.message;
    } else if (payload?.message) {
      errorMessage = payload.message;
    } else if (typeof payload === 'string') {
      errorMessage = payload;
    }

    // Determine status code if present
    const status = payload?.status;
    const title = status ? `Request Failed (${status})` : 'Action Failed';

    // Show non-intrusive toast feedback
    notify.error(title, {
      description: errorMessage,
    });
  }

  return next(action);
};
