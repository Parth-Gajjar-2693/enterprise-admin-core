import type { Middleware } from '@reduxjs/toolkit';

export interface PersistenceConfig {
  key: string;
  whitelist: string[]; // slice names to persist
  storage?: Storage;
  debounceMs?: number;
}

/**
 * Loads persisted state from browser storage.
 */
export function loadPersistedState<T = Record<string, unknown>>(
  key = 'eac_persisted_state',
  storage: Storage = typeof window !== 'undefined' ? localStorage : ({} as Storage)
): Partial<T> | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const serialized = storage.getItem(key);
    if (!serialized) return undefined;
    return JSON.parse(serialized);
  } catch (error) {
    console.warn('Failed to load persisted state from storage:', error);
    return undefined;
  }
}

/**
 * Middleware to selectively persist specified slices to localStorage/sessionStorage.
 */
export function createPersistenceMiddleware(config: PersistenceConfig): Middleware {
  const { key, whitelist, storage = localStorage, debounceMs = 250 } = config;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (storeApi) => (next) => (action) => {
    const result = next(action);

    if (typeof window === 'undefined') return result;

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      try {
        const state = storeApi.getState() as Record<string, unknown>;
        const stateToPersist: Record<string, unknown> = {};

        whitelist.forEach((sliceKey) => {
          if (sliceKey in state) {
            stateToPersist[sliceKey] = state[sliceKey];
          }
        });

        storage.setItem(key, JSON.stringify(stateToPersist));
      } catch (err) {
        console.warn('Failed to persist state:', err);
      }
    }, debounceMs);

    return result;
  };
}
