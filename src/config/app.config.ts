import { API_CONFIG } from './api.config';
import type { BusinessModuleId } from '../modules/manifests';

export const APP_CONFIG = {
  appName: 'Enterprise Admin Core',
  version: '1.0.0',
  api: API_CONFIG,
  enabledModules: [
    'dashboard',
    'users',
    'roles',
    'permissions',
    'companies',
    'departments',
    'branches',
    'company-settings',
    'general-settings',
    'notifications',
    'activity-logs',
    'profile',
  ] satisfies readonly BusinessModuleId[],
  supportedLanguages: ['en', 'es', 'fr', 'de'],
  defaultLanguage: 'en',
  defaultTenantId: 'TENANT-DEFAULT',
} as const;

export * from './api.config';
