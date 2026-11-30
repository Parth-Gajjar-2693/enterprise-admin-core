import { createEntityAdapter, type EntityState } from '@reduxjs/toolkit';
import { baseApi } from '../baseApi';

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'pending' | 'inactive' | 'suspended';
  presence: 'online' | 'offline' | 'busy' | 'away';
  joinedDate: string;
  avatarUrl?: string;
}

/**
 * Normalization Adapter.
 * Provides normalized { ids: string[], entities: Record<string, UserEntity> } structure.
 */
export const usersAdapter = createEntityAdapter<UserEntity>({
  selectId: (user) => user.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

const initialUsersState = usersAdapter.getInitialState();

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ─── Query: Get Normalized Users ──────────────────────────────────────────
    getUsers: builder.query<EntityState<UserEntity, string>, void>({
      query: () => '/users',
      transformResponse: (response: UserEntity[] | { data: UserEntity[] }) => {
        const rawList = Array.isArray(response) ? response : response.data || [];
        return usersAdapter.setAll(initialUsersState, rawList);
      },
      providesTags: (result) =>
        result
          ? [
              ...result.ids.map((id) => ({ type: 'User' as const, id })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),

    // ─── Query: Get Single User ───────────────────────────────────────────────
    getUserById: builder.query<UserEntity, string>({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),

    // ─── Mutation: Add User ───────────────────────────────────────────────────
    addUser: builder.mutation<UserEntity, Partial<UserEntity>>({
      query: (body) => ({
        url: '/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // ─── Mutation: Update User with Optimistic Updates ────────────────────────
    updateUser: builder.mutation<UserEntity, Partial<UserEntity> & { id: string }>({
      query: ({ id, ...patch }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body: patch,
      }),
      // Optimistic update: instantly update cached state before network responds
      async onQueryStarted({ id, ...patch }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          usersApi.util.updateQueryData('getUsers', undefined, (draft) => {
            usersAdapter.updateOne(draft, { id, changes: patch });
          })
        );
        try {
          await queryFulfilled;
        } catch {
          // Roll back optimistic changes if network fails
          patchResult.undo();
        }
      },
      invalidatesTags: (_result, _error, { id }) => [{ type: 'User', id }],
    }),

    // ─── Mutation: Delete User with Optimistic Updates ────────────────────────
    deleteUser: builder.mutation<{ success: boolean; id: string }, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      // Optimistic update: immediately remove user from the list
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          usersApi.util.updateQueryData('getUsers', undefined, (draft) => {
            usersAdapter.removeOne(draft, id);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: (_result, _error, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useAddUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = usersApi;
