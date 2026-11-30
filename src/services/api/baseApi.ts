import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_CONFIG } from '@/config/api.config';
import { buildStandardHeaders } from './interceptors';
import { tokenManager } from './tokenManager';

// ─── Cache Tag Registry ───────────────────────────────────────────────────────

export const TAG_TYPES = [
  'User',
  'Company',
  'Department',
  'Role',
  'Permission',
  'File',
  'Setting',
  'AuditLog',
] as const;

export type TagType = (typeof TAG_TYPES)[number];

// ─── Reusable Cache Tag Helpers ───────────────────────────────────────────────

/**
 * Builds tag array for list queries: provides individual item tags + LIST tag.
 */
export function providesList<R extends { id: string | number }, T extends TagType>(
  resultsWithIds: R[] | undefined,
  tagType: T
) {
  return resultsWithIds
    ? [
        { type: tagType, id: 'LIST' as const },
        ...resultsWithIds.map(({ id }) => ({ type: tagType, id })),
      ]
    : [{ type: tagType, id: 'LIST' as const }];
}

/**
 * Tag to invalidate an entire collection (e.g. after adding a record).
 */
export function invalidatesList<T extends TagType>(tagType: T) {
  return [{ type: tagType, id: 'LIST' as const }];
}

/**
 * Provides single item cache tag.
 */
export function providesItem<T extends TagType>(tagType: T, id?: string | number) {
  return id ? [{ type: tagType, id }] : [];
}

/**
 * Invalidates single item cache tag AND collection list tag.
 */
export function invalidatesItem<T extends TagType>(tagType: T, id?: string | number) {
  return id
    ? [{ type: tagType, id }, { type: tagType, id: 'LIST' as const }]
    : [{ type: tagType, id: 'LIST' as const }];
}

// ─── Base Query Configuration ─────────────────────────────────────────────────

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_CONFIG.baseUrl,
  timeout: API_CONFIG.timeoutMs,
  prepareHeaders: (headers) => {
    return buildStandardHeaders(headers);
  },
});

/**
 * Base query wrapper equipped with mutex-based re-authentication.
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Attempt thread-safe token refresh
    try {
      const newAccessToken = await tokenManager.acquireTokenRefresh(async (refreshToken) => {
        const refreshResponse = await fetch(`${API_CONFIG.baseUrl}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });

        if (!refreshResponse.ok) {
          throw new Error('Refresh token rejected');
        }

        const data = await refreshResponse.json();
        return {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        };
      });

      if (newAccessToken) {
        // Retry initial request with newly acquired token
        result = await rawBaseQuery(args, api, extraOptions);
      }
    } catch {
      tokenManager.clearTokens();
    }
  }

  return result;
};

// ─── Root RTK Query API Slice ─────────────────────────────────────────────────

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: TAG_TYPES,
  // Cache Management: 60s cache retention by default
  keepUnusedDataFor: 60,
  refetchOnFocus: false,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
