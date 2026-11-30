import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AppErrorItem {
  id: string;
  message: string;
  code?: string | number;
  details?: unknown;
  timestamp: number;
}

export interface ErrorState {
  lastError: AppErrorItem | null;
  history: AppErrorItem[];
}

const initialState: ErrorState = {
  lastError: null,
  history: [],
};

export const errorSlice = createSlice({
  name: 'error',
  initialState,
  reducers: {
    recordError: (
      state,
      action: PayloadAction<{
        message: string;
        code?: string | number;
        details?: unknown;
      }>
    ) => {
      const errorItem: AppErrorItem = {
        id: `ERR-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        message: action.payload.message,
        code: action.payload.code,
        details: action.payload.details,
        timestamp: Date.now(),
      };
      state.lastError = errorItem;
      state.history.unshift(errorItem);
      // Keep max 20 history items
      if (state.history.length > 20) {
        state.history.pop();
      }
    },
    clearLastError: (state) => {
      state.lastError = null;
    },
    dismissError: (state, action: PayloadAction<string>) => {
      state.history = state.history.filter((item) => item.id !== action.payload);
      if (state.lastError?.id === action.payload) {
        state.lastError = null;
      }
    },
    clearErrorHistory: (state) => {
      state.lastError = null;
      state.history = [];
    },
  },
});

export const { recordError, clearLastError, dismissError, clearErrorHistory } =
  errorSlice.actions;

interface StateWithError {
  error: ErrorState;
}

export const selectLastError = (state: StateWithError) => state.error.lastError;
export const selectErrorHistory = (state: StateWithError) => state.error.history;

export default errorSlice.reducer;
