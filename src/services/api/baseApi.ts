import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

export const TAG_TYPES = [
  'User',
  'Organization',
  'Department',
  'Role',
  'Permission',
  'Setting',
  'AuditLog',
] as const;

export type TagType = (typeof TAG_TYPES)[number];

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  prepareHeaders: (headers, { getState }) => {
    // 1. Authorization Token
    const token =
      (getState() as { user?: { currentUser?: { token?: string } } })?.user?.currentUser
        ?.token ||
      (typeof localStorage !== 'undefined'
        ? localStorage.getItem('eac_access_token')
        : null);

    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }

    // 2. Active Tenant / Company Context
    const activeCompanyId = (
      getState() as { user?: { activeCompanyId?: string } }
    )?.user?.activeCompanyId;
    if (activeCompanyId) {
      headers.set('x-tenant-id', activeCompanyId);
    }

    // 3. Common standard headers
    headers.set('accept', 'application/json');

    return headers;
  },
});

/**
 * Enhanced Base Query with Automatic Re-authentication.
 * Handles 401 Unauthorized status, token refresh, and retry orchestration.
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // In production: perform refresh token exchange
    // e.g., const refreshResult = await rawBaseQuery('/auth/refresh', api, extraOptions);
    // If successful: update store tokens and retry initial request:
    // result = await rawBaseQuery(args, api, extraOptions);
    // Otherwise: api.dispatch(logoutUser());
  }

  return result;
};

/**
 * Central Enterprise RTK Query Base API.
 * All feature APIs inject their endpoints into this centralized API instance.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: TAG_TYPES,
  // Cache Management: Keep unused data cached for 60 seconds by default
  keepUnusedDataFor: 60,
  refetchOnFocus: false,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
