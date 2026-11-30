import { baseApi, invalidatesList, providesList } from '../baseApi';
import { tokenManager } from '../tokenManager';
import type {
  LoginCredentials,
  LoginResponse,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  TwoFactorVerifyPayload,
  ChangePasswordPayload,
  UpdateProfilePayload,
  ActiveSession,
  User,
} from '@/types/auth.types';
import type { ApiResponse } from '@/types/api.types';
import { setCurrentUser, logoutUser, updateUserProfile } from '@/store/slices/userSlice';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ─── 1. Login ─────────────────────────────────────────────────────────────
    login: builder.mutation<LoginResponse, LoginCredentials>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(credentials, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (!data.requiresTwoFactor && data.tokens) {
            tokenManager.setTokens(
              data.tokens.accessToken,
              data.tokens.refreshToken,
              credentials.rememberMe ?? false
            );
            dispatch(setCurrentUser(data.user));
          }
        } catch {
          // Handled by component error boundary or rtkErrorMiddleware
        }
      },
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // ─── 2. Logout ────────────────────────────────────────────────────────────
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        tokenManager.clearTokens();
        dispatch(logoutUser());
        try {
          await queryFulfilled;
        } catch {
          // Even if server call fails, client session is cleared
        }
      },
      invalidatesTags: ['User', 'AuditLog', 'Setting'],
    }),

    // ─── 3. Forgot Password ───────────────────────────────────────────────────
    forgotPassword: builder.mutation<ApiResponse<{ sent: boolean }>, ForgotPasswordPayload>({
      query: (body) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),

    // ─── 4. Reset Password ────────────────────────────────────────────────────
    resetPassword: builder.mutation<ApiResponse<{ success: boolean }>, ResetPasswordPayload>({
      query: (body) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),

    // ─── 5. Email Verification ────────────────────────────────────────────────
    verifyEmail: builder.mutation<ApiResponse<{ verified: boolean }>, VerifyEmailPayload>({
      query: (body) => ({
        url: '/auth/verify-email',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // ─── 6. Two-Factor Authentication Verification ───────────────────────────
    verify2FA: builder.mutation<LoginResponse, TwoFactorVerifyPayload>({
      query: (body) => ({
        url: '/auth/2fa/verify',
        method: 'POST',
        body,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.tokens) {
            tokenManager.setTokens(data.tokens.accessToken, data.tokens.refreshToken, true);
            dispatch(setCurrentUser(data.user));
          }
        } catch {
          // Handled by caller
        }
      },
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // ─── 7. Change Password ───────────────────────────────────────────────────
    changePassword: builder.mutation<ApiResponse<{ success: boolean }>, ChangePasswordPayload>({
      query: (body) => ({
        url: '/auth/change-password',
        method: 'POST',
        body,
      }),
    }),

    // ─── 8. Update Profile ────────────────────────────────────────────────────
    updateProfile: builder.mutation<ApiResponse<User>, UpdateProfilePayload>({
      query: (body) => ({
        url: '/auth/profile',
        method: 'PUT',
        body,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const updated = data.data || data;
          dispatch(updateUserProfile(updated));
        } catch {
          // Handled by caller
        }
      },
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // ─── 9. Session Management: List Active Sessions ──────────────────────────
    getActiveSessions: builder.query<ActiveSession[], void>({
      query: () => '/auth/sessions',
      transformResponse: (response: ApiResponse<ActiveSession[]> | ActiveSession[]) => {
        return Array.isArray(response) ? response : response.data || [];
      },
      providesTags: (result) => providesList(result, 'Setting'),
    }),

    // ─── 10. Session Management: Revoke Session ───────────────────────────────
    revokeSession: builder.mutation<ApiResponse<{ revoked: boolean }>, string>({
      query: (sessionId) => ({
        url: `/auth/sessions/${sessionId}`,
        method: 'DELETE',
      }),
      invalidatesTags: invalidatesList('Setting'),
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyEmailMutation,
  useVerify2FAMutation,
  useChangePasswordMutation,
  useUpdateProfileMutation,
  useGetActiveSessionsQuery,
  useRevokeSessionMutation,
} = authApi;
