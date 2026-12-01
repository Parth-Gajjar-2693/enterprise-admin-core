import type { ComponentType, ReactNode } from 'react';

export interface ModuleSettingDefinition {
  key: string;
  label: string;
  type: 'boolean' | 'number' | 'string';
  defaultValue?: boolean | number | string;
}

export interface ModuleNavigationItem<TId extends string = string> {
  id: TId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string | number;
}

export interface ModuleNavigationGroup<TId extends string = string> {
  section: string;
  order: number;
  items: ModuleNavigationItem<TId>[];
}

export interface ModuleManifest<TId extends string = string> {
  id: TId;
  label: string;
  description: string;
  version: string;
  dependencies: readonly string[];
  permissions: readonly string[];
  route: {
    path: string;
  };
  showcase?: boolean;
  navigation: {
    section: string;
    label: string;
    icon: ComponentType<{ className?: string }>;
    sectionOrder: number;
    order: number;
    badge?: string | number;
  };
  settings?: readonly ModuleSettingDefinition[];
}

export interface ModulePageContext<TId extends string = string> {
  userName: string;
  onNavigate: (moduleId: TId) => void;
}

export interface RegisteredModule<TId extends string = string>
  extends ModuleManifest<TId> {
  renderPage: (context: ModulePageContext<TId>) => ReactNode;
}
