import type { ReactNode } from 'react';
import { BusinessModulesShowcase } from '@/components/showcase/BusinessModulesShowcase';
import { APP_CONFIG } from '@/config/app.config';
import { createModuleRegistry } from './registry';
import { WORKSPACE_MODULE_MANIFESTS } from './manifests';
import type { BusinessModuleId } from './manifests';
import type { ModulePageContext } from './moduleTypes';

const renderShowcaseModule =
  (activeModule: BusinessModuleId) =>
  ({ userName, onNavigate }: ModulePageContext<BusinessModuleId>) => (
    <BusinessModulesShowcase
      activeModule={activeModule}
      onActiveModuleChange={onNavigate}
      presentation="workspace"
      userName={userName}
    />
  );

const moduleRenderers: Record<
  BusinessModuleId,
  (context: ModulePageContext<BusinessModuleId>) => ReactNode
> = {
  dashboard: renderShowcaseModule('dashboard'),
  users: renderShowcaseModule('users'),
  roles: renderShowcaseModule('roles'),
  permissions: renderShowcaseModule('permissions'),
  companies: renderShowcaseModule('companies'),
  departments: renderShowcaseModule('departments'),
  branches: renderShowcaseModule('branches'),
  'company-settings': renderShowcaseModule('company-settings'),
  'general-settings': renderShowcaseModule('general-settings'),
  notifications: renderShowcaseModule('notifications'),
  'activity-logs': renderShowcaseModule('activity-logs'),
  profile: renderShowcaseModule('profile'),
};

const registeredModules = WORKSPACE_MODULE_MANIFESTS.map((manifest) => ({
  ...manifest,
  renderPage: moduleRenderers[manifest.id],
}));

export const workspaceModuleRegistry = createModuleRegistry(
  registeredModules,
  APP_CONFIG.enabledModules,
);

function getDefaultWorkspaceModule() {
  const module = workspaceModuleRegistry.getModuleById('dashboard');
  if (!module) {
    throw new Error(
      'The dashboard module must be enabled as the workspace entry point.',
    );
  }
  return module;
}

export const DEFAULT_WORKSPACE_MODULE = getDefaultWorkspaceModule();
