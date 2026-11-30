export type Environment = 'development' | 'qa' | 'staging' | 'production';

export interface EnvironmentApiConfig {
  baseUrl: string;
  wsUrl?: string;
  timeoutMs: number;
  uploadTimeoutMs: number;
}

const ENV_API_CONFIGS: Record<Environment, EnvironmentApiConfig> = {
  development: {
    baseUrl: 'https://dev-api.enterprise.local/v1',
    wsUrl: 'wss://dev-api.enterprise.local/ws',
    timeoutMs: 15000,
    uploadTimeoutMs: 60000,
  },
  qa: {
    baseUrl: 'https://qa-api.enterprise.internal/v1',
    wsUrl: 'wss://qa-api.enterprise.internal/ws',
    timeoutMs: 20000,
    uploadTimeoutMs: 120000,
  },
  staging: {
    baseUrl: 'https://staging-api.enterprise.com/v1',
    wsUrl: 'wss://staging-api.enterprise.com/ws',
    timeoutMs: 15000,
    uploadTimeoutMs: 90000,
  },
  production: {
    baseUrl: 'https://api.enterprise.com/v1',
    wsUrl: 'wss://api.enterprise.com/ws',
    timeoutMs: 10000,
    uploadTimeoutMs: 60000,
  },
};

/**
 * Detect current application environment based on Vite env variables.
 */
export function getCurrentEnvironment(): Environment {
  const mode = import.meta.env.MODE;
  if (mode === 'production') return 'production';
  if (mode === 'staging') return 'staging';
  if (mode === 'qa') return 'qa';
  return 'development';
}

const currentEnv = getCurrentEnvironment();
const envConfig = ENV_API_CONFIGS[currentEnv];

export const API_CONFIG = {
  currentEnvironment: currentEnv,
  // Allow override via VITE_API_BASE_URL env var if provided
  baseUrl: import.meta.env.VITE_API_BASE_URL || envConfig.baseUrl,
  wsUrl: import.meta.env.VITE_WS_URL || envConfig.wsUrl,
  timeoutMs: envConfig.timeoutMs,
  uploadTimeoutMs: envConfig.uploadTimeoutMs,
  clientVersion: '1.0.0',
  defaultPageSize: 10,
  maxPageSize: 100,
  // Standardized API path catalogue
  endpoints: {
    auth: {
      login: '/auth/login',
      logout: '/auth/logout',
      refresh: '/auth/refresh',
      me: '/auth/me',
      twoFactor: '/auth/2fa',
    },
    users: '/users',
    companies: '/companies',
    departments: '/departments',
    roles: '/roles',
    permissions: '/permissions',
    auditLogs: '/audit-logs',
    files: {
      upload: '/files/upload',
      presign: '/files/presign',
      detail: (id: string) => `/files/${id}`,
    },
    settings: '/settings',
  },
  // Retry strategy
  retryPolicy: {
    maxRetries: 3,
    retryStatusCodes: [408, 502, 503, 504],
    backoffBaseMs: 1000,
  },
} as const;
