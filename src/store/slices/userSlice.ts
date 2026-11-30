import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  department?: string;
  role: string;
  permissions: string[];
}

export interface UserState {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  activeCompanyId: string | null;
  activeBranchId: string | null;
}

const initialState: UserState = {
  currentUser: {
    id: 'USR-ADMIN-01',
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdyne.com',
    department: 'Engineering',
    role: 'super_admin',
    permissions: [
      'users:read',
      'users:create',
      'users:update',
      'users:delete',
      'roles:manage',
      'settings:update',
      'reports:export',
    ],
  },
  isAuthenticated: true,
  activeCompanyId: 'CMP-001',
  activeBranchId: 'BR-MAIN',
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<UserProfile | null>) => {
      state.currentUser = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    updateUserProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, ...action.payload };
      }
    },
    setActiveCompany: (state, action: PayloadAction<string>) => {
      state.activeCompanyId = action.payload;
    },
    setActiveBranch: (state, action: PayloadAction<string | null>) => {
      state.activeBranchId = action.payload;
    },
    logoutUser: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;
      state.activeCompanyId = null;
      state.activeBranchId = null;
    },
  },
});

export const {
  setCurrentUser,
  updateUserProfile,
  setActiveCompany,
  setActiveBranch,
  logoutUser,
} = userSlice.actions;

// Selectors
interface StateWithUser {
  user: UserState;
}

export const selectUserState = (state: StateWithUser) => state.user;
export const selectCurrentUser = (state: StateWithUser) => state.user.currentUser;
export const selectIsAuthenticated = (state: StateWithUser) => state.user.isAuthenticated;
export const selectUserPermissions = (state: StateWithUser) =>
  state.user.currentUser?.permissions ?? [];

export const selectHasPermission = (permission: string) =>
  createSelector([selectUserPermissions], (permissions) =>
    permissions.includes('*') || permissions.includes(permission)
  );

export const selectHasRole = (role: string) =>
  createSelector([selectCurrentUser], (user) => user?.role === role);

export default userSlice.reducer;
