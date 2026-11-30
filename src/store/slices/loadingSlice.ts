import {
  createSlice,
  type PayloadAction,
  isPending,
  isFulfilled,
  isRejected,
} from '@reduxjs/toolkit';

export interface LoadingState {
  globalLoadingCount: number;
  scopedLoading: Record<string, boolean>;
}

const initialState: LoadingState = {
  globalLoadingCount: 0,
  scopedLoading: {},
};

export const loadingSlice = createSlice({
  name: 'loading',
  initialState,
  reducers: {
    startLoading: (state, action: PayloadAction<string | undefined>) => {
      state.globalLoadingCount += 1;
      if (action.payload) {
        state.scopedLoading[action.payload] = true;
      }
    },
    stopLoading: (state, action: PayloadAction<string | undefined>) => {
      state.globalLoadingCount = Math.max(0, state.globalLoadingCount - 1);
      if (action.payload) {
        delete state.scopedLoading[action.payload];
      }
    },
    clearAllLoading: (state) => {
      state.globalLoadingCount = 0;
      state.scopedLoading = {};
    },
  },
  extraReducers: (builder) => {
    // Automatically track all RTK Query operations
    builder
      .addMatcher(isPending, (state) => {
        state.globalLoadingCount += 1;
      })
      .addMatcher(isFulfilled, (state) => {
        state.globalLoadingCount = Math.max(0, state.globalLoadingCount - 1);
      })
      .addMatcher(isRejected, (state) => {
        state.globalLoadingCount = Math.max(0, state.globalLoadingCount - 1);
      });
  },
});

export const { startLoading, stopLoading, clearAllLoading } = loadingSlice.actions;

interface StateWithLoading {
  loading: LoadingState;
}

export const selectIsGlobalLoading = (state: StateWithLoading) =>
  state.loading.globalLoadingCount > 0;

export const selectIsScopedLoading = (scopeKey: string) => (state: StateWithLoading) =>
  !!state.loading.scopedLoading[scopeKey];

export default loadingSlice.reducer;
