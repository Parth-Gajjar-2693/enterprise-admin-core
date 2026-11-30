import { baseApi, providesList, invalidatesList, invalidatesItem } from '../baseApi';
import { serializeQueryParams } from '../interceptors';
import type { PaginatedResponse, QueryParams, ApiResponse } from '@/types/api.types';

export interface AuditLogItem {
  id: string;
  action: string;
  module: string;
  actor: string;
  ipAddress: string;
  status: 'success' | 'warning' | 'error';
  timestamp: string;
}

export const dataApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ─── Paginated, Searchable & Filtered Data Query ──────────────────────────
    getAuditLogs: builder.query<PaginatedResponse<AuditLogItem>, QueryParams | void>({
      query: (params) => ({
        url: `/audit-logs${serializeQueryParams(params || undefined)}`,
        method: 'GET',
      }),
      transformResponse: (response: PaginatedResponse<AuditLogItem> | AuditLogItem[]) => {
        // Automatically envelope into standard PaginatedResponse if API returns array
        if (Array.isArray(response)) {
          return {
            success: true,
            data: response,
            meta: {
              page: 1,
              pageSize: response.length,
              total: response.length,
              totalPages: 1,
              hasNextPage: false,
              hasPrevPage: false,
            },
            timestamp: new Date().toISOString(),
          };
        }
        return response;
      },
      providesTags: (result) => providesList(result?.data, 'AuditLog'),
    }),

    // ─── Create Audit Event Mutation ──────────────────────────────────────────
    createAuditEvent: builder.mutation<ApiResponse<AuditLogItem>, Partial<AuditLogItem>>({
      query: (body) => ({
        url: '/audit-logs',
        method: 'POST',
        body,
      }),
      invalidatesTags: invalidatesList('AuditLog'),
    }),

    // ─── Delete Audit Event Mutation ──────────────────────────────────────────
    deleteAuditEvent: builder.mutation<ApiResponse<{ id: string }>, string>({
      query: (id) => ({
        url: `/audit-logs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => invalidatesItem('AuditLog', id),
    }),
  }),
});

export const {
  useGetAuditLogsQuery,
  useCreateAuditEventMutation,
  useDeleteAuditEventMutation,
} = dataApi;
