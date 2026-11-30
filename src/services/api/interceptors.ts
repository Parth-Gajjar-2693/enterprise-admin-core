import type { QueryParams, ApiErrorResponse } from '@/types/api.types';
import { API_CONFIG } from '@/config/api.config';
import { tokenManager } from './tokenManager';

/**
 * Builds standard enterprise request headers.
 */
export function buildStandardHeaders(
  headers: Headers,
  customTenantId?: string
): Headers {
  // 1. Bearer Token
  const token = tokenManager.getAccessToken();
  if (token && !headers.has('authorization')) {
    headers.set('authorization', `Bearer ${token}`);
  }

  // 2. Multi-tenancy Isolation Header
  const tenantId = customTenantId || tokenManager.getActiveTenantId();
  if (tenantId && !headers.has('x-tenant-id')) {
    headers.set('x-tenant-id', tenantId);
  }

  // 3. Traceability Request ID
  if (!headers.has('x-request-id')) {
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    headers.set('x-request-id', requestId);
  }

  // 4. Client Version & JSON Accept
  if (!headers.has('x-client-version')) {
    headers.set('x-client-version', API_CONFIG.clientVersion);
  }
  if (!headers.has('accept')) {
    headers.set('accept', 'application/json');
  }

  return headers;
}

/**
 * Serializes standard QueryParams (pagination, search, sorting, filters) into a URL query string.
 */
export function serializeQueryParams(params?: QueryParams): string {
  if (!params) return '';

  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set('page', String(params.page));
  }
  if (params.pageSize !== undefined) {
    searchParams.set('pageSize', String(params.pageSize));
  }
  if (params.search) {
    searchParams.set('search', params.search.trim());
  }
  if (params.sortBy) {
    searchParams.set('sortBy', params.sortBy);
  }
  if (params.sortOrder) {
    searchParams.set('sortOrder', params.sortOrder);
  }
  if (params.includes?.length) {
    searchParams.set('includes', params.includes.join(','));
  }

  // Flatten filter objects into query params (e.g. filter[status]=active)
  if (params.filters) {
    Object.entries(params.filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        if (Array.isArray(val)) {
          val.forEach((item) => searchParams.append(`filter[${key}][]`, String(item)));
        } else {
          searchParams.set(`filter[${key}]`, String(val));
        }
      }
    });
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

/**
 * Standardizes raw HTTP or fetch errors into a normalized ApiErrorResponse.
 */
export function normalizeApiError(error: unknown, status = 500): ApiErrorResponse {
  const timestamp = new Date().toISOString();

  if (typeof error === 'object' && error !== null) {
    const errObj = error as Record<string, unknown>;
    const data = (errObj.data || errObj) as Record<string, unknown>;

    return {
      success: false,
      message:
        (data.message as string) ||
        (errObj.error as string) ||
        (errObj.message as string) ||
        'An unexpected server error occurred.',
      statusCode: (errObj.status as number) || status,
      errorCode: (data.errorCode as string) || (data.code as string) || `HTTP_${status}`,
      errors: (data.errors as ApiErrorResponse['errors']) || undefined,
      timestamp: (data.timestamp as string) || timestamp,
      path: (data.path as string) || undefined,
      requestId: (data.requestId as string) || undefined,
    };
  }

  return {
    success: false,
    message: typeof error === 'string' ? error : 'Network error or service unavailable.',
    statusCode: status,
    errorCode: `HTTP_${status}`,
    timestamp,
  };
}
