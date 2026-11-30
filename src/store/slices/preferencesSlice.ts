import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface PreferencesState {
  density: 'comfortable' | 'compact';
  pageSize: number;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  notificationsSound: boolean;
  tableColumnVisibility: Record<string, Record<string, boolean>>; // tableId -> { columnId: boolean }
}

const initialState: PreferencesState = {
  density: 'comfortable',
  pageSize: 10,
  dateFormat: 'yyyy-MM-dd',
  timeFormat: '24h',
  notificationsSound: true,
  tableColumnVisibility: {},
};

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setDensity: (state, action: PayloadAction<'comfortable' | 'compact'>) => {
      state.density = action.payload;
    },
    setPageSize: (state, action: PayloadAction<number>) => {
      state.pageSize = action.payload;
    },
    setDateFormat: (state, action: PayloadAction<string>) => {
      state.dateFormat = action.payload;
    },
    setTimeFormat: (state, action: PayloadAction<'12h' | '24h'>) => {
      state.timeFormat = action.payload;
    },
    setNotificationsSound: (state, action: PayloadAction<boolean>) => {
      state.notificationsSound = action.payload;
    },
    setTableColumns: (
      state,
      action: PayloadAction<{ tableId: string; visibility: Record<string, boolean> }>
    ) => {
      state.tableColumnVisibility[action.payload.tableId] = action.payload.visibility;
    },
    resetPreferences: () => initialState,
  },
});

export const {
  setDensity,
  setPageSize,
  setDateFormat,
  setTimeFormat,
  setNotificationsSound,
  setTableColumns,
  resetPreferences,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
