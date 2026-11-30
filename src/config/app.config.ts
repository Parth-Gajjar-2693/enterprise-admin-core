import { API_CONFIG } from './api.config';

export const APP_CONFIG = {
  appName: 'Enterprise Admin Core',
  version: '1.0.0',
  api: API_CONFIG,
  supportedLanguages: ['en', 'es', 'fr', 'de'],
  defaultLanguage: 'en',
  defaultTenantId: 'TENANT-DEFAULT',
} as const;

export * from './api.config';
