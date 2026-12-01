import type {
  ModuleManifest,
  ModuleNavigationGroup,
} from './moduleTypes';

export interface ModuleRegistry<TModule extends ModuleManifest> {
  readonly allModules: readonly TModule[];
  readonly modules: readonly TModule[];
  getModuleById: (id: string) => TModule | undefined;
  getModuleByPath: (path: string) => TModule | undefined;
  getNavigationGroups: (
    visibleModuleIds?: readonly string[],
  ) => ModuleNavigationGroup[];
}

export function createModuleRegistry<
  TId extends string,
  TModule extends ModuleManifest<TId>,
>(
  manifests: readonly TModule[],
  enabledModuleIds: readonly TId[] = manifests.map(({ id }) => id),
): ModuleRegistry<TModule> {
  const modulesById = new Map<string, TModule>();
  const paths = new Set<string>();

  for (const manifest of manifests) {
    if (modulesById.has(manifest.id)) {
      throw new Error(`Duplicate module id "${manifest.id}".`);
    }
    if (paths.has(manifest.route.path)) {
      throw new Error(`Duplicate module route "${manifest.route.path}".`);
    }
    modulesById.set(manifest.id, manifest);
    paths.add(manifest.route.path);
  }

  const visitStates = new Map<string, 'visiting' | 'visited'>();
  const visit = (moduleId: string, dependencyPath: string[] = []) => {
    const state = visitStates.get(moduleId);
    if (state === 'visited') return;
    if (state === 'visiting') {
      throw new Error(
        `Circular module dependency: ${[...dependencyPath, moduleId].join(' -> ')}.`,
      );
    }

    const manifest = modulesById.get(moduleId);
    if (!manifest) {
      throw new Error(`Unknown module dependency "${moduleId}".`);
    }

    visitStates.set(moduleId, 'visiting');
    for (const dependency of manifest.dependencies) {
      visit(dependency, [...dependencyPath, moduleId]);
    }
    visitStates.set(moduleId, 'visited');
  };

  manifests.forEach(({ id }) => visit(id));

  const enabledIds = new Set<string>();
  const enableWithDependencies = (moduleId: string) => {
    const manifest = modulesById.get(moduleId);
    if (!manifest) {
      throw new Error(`Cannot enable unknown module "${moduleId}".`);
    }
    if (enabledIds.has(moduleId)) return;

    enabledIds.add(moduleId);
    manifest.dependencies.forEach(enableWithDependencies);
  };

  enabledModuleIds.forEach(enableWithDependencies);

  const enabledModules = manifests.filter(({ id }) => enabledIds.has(id));

  return {
    allModules: manifests,
    modules: enabledModules,
    getModuleById: (id) => enabledModules.find((module) => module.id === id),
    getModuleByPath: (path) =>
      enabledModules.find((module) => module.route.path === path),
    getNavigationGroups: (visibleModuleIds) => {
      const visibleIds = visibleModuleIds
        ? new Set(visibleModuleIds)
        : new Set(enabledModules.map(({ id }) => id));
      const groups = new Map<
        string,
        {
          order: number;
          items: Array<
            ModuleNavigationGroup['items'][number] & { order: number }
          >;
        }
      >();

      for (const module of enabledModules) {
        if (!visibleIds.has(module.id)) continue;

        const { section, sectionOrder, order, label, icon, badge } =
          module.navigation;
        const group = groups.get(section) ?? { order: sectionOrder, items: [] };
        group.items.push({ id: module.id, label, icon, badge, order });
        groups.set(section, group);
      }

      return [...groups.entries()]
        .sort(([, left], [, right]) => left.order - right.order)
        .map(([section, group]) => ({
          section,
          order: group.order,
          items: group.items
            .sort((left, right) => left.order - right.order)
            .map(({ id, label, icon, badge }) => ({
              id,
              label,
              icon,
              badge,
            })),
        }));
    },
  };
}
