import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '@/services/api/baseApi';
import uiReducer from './slices/uiSlice';
import userReducer from './slices/userSlice';
import preferencesReducer from './slices/preferencesSlice';
import loadingReducer from './slices/loadingSlice';
import errorReducer from './slices/errorSlice';
import {
  createPersistenceMiddleware,
  loadPersistedState,
} from './middleware/persistenceMiddleware';
import { rtkErrorMiddleware } from './middleware/errorMiddleware';

const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  ui: uiReducer,
  user: userReducer,
  preferences: preferencesReducer,
  loading: loadingReducer,
  error: errorReducer,
});

// Hydrate selected slices from persistent local storage
const preloadedState = loadPersistedState<Partial<ReturnType<typeof rootReducer>>>(
  'eac_admin_state'
);

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: preloadedState as any, // eslint-disable-line @typescript-eslint/no-explicit-any
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore RTK Query internal action paths and payload elements if any
        ignoredActions: ['api/executeMutation/fulfilled', 'api/executeQuery/fulfilled'],
      },
    }).concat(
      baseApi.middleware,
      rtkErrorMiddleware,
      createPersistenceMiddleware({
        key: 'eac_admin_state',
        whitelist: ['preferences', 'ui'],
        debounceMs: 300,
      })
    ),
  devTools: import.meta.env.DEV,
});

// Enable listener behavior for refetchOnFocus and refetchOnReconnect
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export * from './hooks';
export * from './slices';

