import { useState } from 'react';
import {
  CircleCheck,
  KeyRound,
  LockKeyhole,
  Plus,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { AppTabs } from '@/components/navigation/AppTabs';
import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { StatCard } from '@/components/data-display/StatCard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { Alert } from '@/components/feedback/Alert';
import { CheckboxField } from '@/components/forms/CheckboxField';
import { Button } from '@/components/ui/button';
import { hasPermission } from '@/core/permissions';
import { notify } from '@/components/feedback/Toast';

type AuthorizationTab = 'roles' | 'permissions' | 'mappings' | 'policies';

interface RoleRecord extends Record<string, unknown> {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
}

interface PermissionRecord extends Record<string, unknown> {
  id: string;
  module: string;
  action: string;
  description: string;
}

interface UserRecord {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

const PERMISSIONS: PermissionRecord[] = [
  { id: 'dashboard:read', module: 'Dashboard', action: 'Read', description: 'View dashboard and summary metrics.' },
  { id: 'users:read', module: 'Users', action: 'Read', description: 'View user profiles and directory.' },
  { id: 'users:create', module: 'Users', action: 'Create', description: 'Invite and create user accounts.' },
  { id: 'users:update', module: 'Users', action: 'Update', description: 'Edit user profiles and settings.' },
  { id: 'users:delete', module: 'Users', action: 'Delete', description: 'Remove user accounts.' },
  { id: 'roles:manage', module: 'Roles', action: 'Manage', description: 'Create roles and assign access.' },
  { id: 'permissions:manage', module: 'Permissions', action: 'Manage', description: 'Manage permission definitions.' },
  { id: 'reports:read', module: 'Reports', action: 'Read', description: 'View reports and analytics.' },
  { id: 'reports:export', module: 'Reports', action: 'Export', description: 'Download report data.' },
  { id: 'settings:read', module: 'Settings', action: 'Read', description: 'View organization settings.' },
  { id: 'settings:update', module: 'Settings', action: 'Update', description: 'Change organization settings.' },
  { id: 'files:read', module: 'Files', action: 'Read', description: 'View shared files.' },
  { id: 'files:upload', module: 'Files', action: 'Upload', description: 'Upload and replace files.' },
  { id: 'files:delete', module: 'Files', action: 'Delete', description: 'Delete shared files.' },
];

const INITIAL_ROLES: RoleRecord[] = [
  {
    id: 'administrator',
    name: 'Administrator',
    description: 'Full control across the application.',
    permissions: PERMISSIONS.map(({ id }) => id),
    isSystem: true,
  },
  {
    id: 'manager',
    name: 'Manager',
    description: 'Manage users and view operational reports.',
    permissions: [
      'dashboard:read',
      'users:read',
      'users:create',
      'users:update',
      'reports:read',
      'settings:read',
      'files:read',
    ],
    isSystem: true,
  },
  {
    id: 'viewer',
    name: 'Viewer',
    description: 'Read-only access to assigned business areas.',
    permissions: ['dashboard:read', 'users:read', 'reports:read'],
    isSystem: true,
  },
];

const INITIAL_USERS: UserRecord[] = [
  { id: 'USR-101', name: 'Sarah Connor', email: 'sarah.connor@cyberdyne.com', roles: ['administrator'] },
  { id: 'USR-102', name: 'Alex Murphy', email: 'alex.murphy@omnicorp.com', roles: ['manager'] },
  { id: 'USR-103', name: 'Ellen Ripley', email: 'ripley@weyland-yutani.com', roles: ['viewer'] },
];

const ROUTES = [
  { id: 'route-dashboard', path: '/dashboard', permission: 'dashboard:read' },
  { id: 'route-users', path: '/users', permission: 'users:read' },
  { id: 'route-users-create', path: '/users/new', permission: 'users:create' },
  { id: 'route-reports-export', path: '/reports/export', permission: 'reports:export' },
  { id: 'route-settings', path: '/settings', permission: 'settings:read' },
  { id: 'route-roles', path: '/roles', permission: 'roles:manage' },
];

const MENU_ITEMS = [
  { label: 'Dashboard', permission: 'dashboard:read' },
  { label: 'Users', permission: 'users:read' },
  { label: 'Reports', permission: 'reports:read' },
  { label: 'Settings', permission: 'settings:read' },
  { label: 'Role Management', permission: 'roles:manage' },
];

const PERMISSION_COLUMNS: DataTableColumn<PermissionRecord>[] = [
  { id: 'module', header: 'Module', accessorKey: 'module', sortable: true },
  { id: 'action', header: 'Action', accessorKey: 'action', sortable: true },
  { id: 'key', header: 'Permission Key', accessorKey: 'id' },
  { id: 'description', header: 'Purpose', accessorKey: 'description' },
];

export function AuthorizationShowcase() {
  const [activeTab, setActiveTab] = useState<AuthorizationTab>('roles');
  const [roles, setRoles] = useState<RoleRecord[]>(INITIAL_ROLES);
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [activeRoleId, setActiveRoleId] = useState('viewer');
  const [attemptedRoute, setAttemptedRoute] = useState(ROUTES[5]);

  const activeRole = roles.find((role) => role.id === activeRoleId) ?? roles[0];
  const activePermissions = activeRole?.permissions ?? [];
  const allowedRoute = attemptedRoute
    ? hasPermission(activePermissions, attemptedRoute.permission)
    : false;

  const updateRolePermissions = (roleId: string, permissionId: string, checked: boolean) => {
    setRoles((currentRoles) =>
      currentRoles.map((role) => {
        if (role.id !== roleId) return role;
        const permissions = checked
          ? [...new Set([...role.permissions, permissionId])]
          : role.permissions.filter((permission) => permission !== permissionId);
        return { ...role, permissions };
      }),
    );
  };

  const updateUserRole = (userId: string, roleId: string, checked: boolean) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.id !== userId) return user;
        const assignedRoles = checked
          ? [...new Set([...user.roles, roleId])]
          : user.roles.filter((assignedRole) => assignedRole !== roleId);
        return { ...user, roles: assignedRoles };
      }),
    );
  };

  const addRole = () => {
    const roleNumber = roles.filter((role) => !role.isSystem).length + 1;
    const newRole: RoleRecord = {
      id: `custom-role-${Date.now()}`,
      name: `Custom Role ${roleNumber}`,
      description: 'Configure permissions for this role.',
      permissions: [],
      isSystem: false,
    };
    setRoles((currentRoles) => [...currentRoles, newRole]);
    setActiveRoleId(newRole.id);
    notify.success(`${newRole.name} created`, {
      description: 'Assign permissions and users to finish configuring this role.',
    });
  };

  const deleteRole = (roleId: string) => {
    const roleToDelete = roles.find((role) => role.id === roleId);
    if (!roleToDelete || roleToDelete.isSystem) return;
    setRoles((currentRoles) => currentRoles.filter((role) => role.id !== roleId));
    setUsers((currentUsers) =>
      currentUsers.map((user) => ({
        ...user,
        roles: user.roles.filter((assignedRole) => assignedRole !== roleId),
      })),
    );
    if (activeRoleId === roleId) setActiveRoleId('administrator');
    notify.info(`${roleToDelete.name} deleted`);
  };

  const toggleModule = (module: string, checked: boolean) => {
    const modulePermissions = PERMISSIONS.filter(
      (permission) => permission.module.toLowerCase() === module.toLowerCase(),
    );
    setRoles((currentRoles) =>
      currentRoles.map((role) => {
        if (role.id !== activeRoleId) return role;
        const remaining = role.permissions.filter(
          (permission) => !modulePermissions.some((item) => item.id === permission),
        );
        return {
          ...role,
          permissions: checked
            ? [...remaining, ...modulePermissions.map((permission) => permission.id)]
            : remaining,
        };
      }),
    );
  };

  const roleColumns: DataTableColumn<RoleRecord>[] = [
    {
      id: 'name',
      header: 'Role',
      accessorFn: (role) => (
        <div>
          <p className="font-medium text-foreground">{role.name}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{role.description}</p>
        </div>
      ),
      sortable: true,
    },
    {
      id: 'type',
      header: 'Type',
      accessorFn: (role) => (
        <StatusBadge
          status={role.isSystem ? 'active' : 'pending'}
          label={role.isSystem ? 'System' : 'Custom'}
          size="sm"
        />
      ),
    },
    {
      id: 'permissions',
      header: 'Permissions',
      accessorFn: (role) => role.permissions.length,
      sortable: true,
    },
    {
      id: 'members',
      header: 'Users',
      accessorFn: (role) => users.filter((user) => user.roles.includes(role.id)).length,
    },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (role) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={role.id === activeRoleId ? 'secondary' : 'outline'}
            onClick={() => setActiveRoleId(role.id)}
          >
            {role.id === activeRoleId ? 'Selected' : 'Configure'}
          </Button>
          {!role.isSystem && (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Delete ${role.name}`}
              onClick={() => deleteRole(role.id)}
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Shield className="size-5 text-primary" aria-hidden="true" />
            <h2 className="text-xl font-semibold tracking-tight">Authorization</h2>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Manage role-based access, permission mappings, protected routes, and module visibility.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          Preview as
          <select
            aria-label="Preview authorization as role"
            value={activeRoleId}
            onChange={(event) => setActiveRoleId(event.target.value)}
            className="h-9 min-w-40 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          >
            {roles.map((role) => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Roles" value={roles.length} icon={Users} description="System and custom roles" />
        <StatCard title="Permissions" value={PERMISSIONS.length} icon={KeyRound} description="Across application modules" />
        <StatCard title="Current Role Access" value={activePermissions.length} icon={LockKeyhole} description={`${activeRole?.name ?? 'Role'} permissions enabled`} />
      </div>

      <AppTabs
        variant="pills"
        className="flex-wrap"
        value={activeTab}
        onChange={(value) => setActiveTab(value as AuthorizationTab)}
        tabs={[
          { id: 'roles', label: 'Role Management', icon: Users },
          { id: 'permissions', label: 'Permission Management', icon: KeyRound, badge: PERMISSIONS.length },
          { id: 'mappings', label: 'Role & User Mapping', icon: CircleCheck },
          { id: 'policies', label: 'Access Policies', icon: LockKeyhole },
        ]}
      />

      {activeTab === 'roles' && (
        <WidgetCard
          title="Role Management"
          subtitle="Create roles and configure their access through permission mappings."
          action={<Button size="sm" onClick={addRole}><Plus className="size-3.5" />Create role</Button>}
        >
          <DataTable
            data={roles}
            columns={roleColumns}
            getRowId={(role) => role.id}
            searchPlaceholder="Search roles..."
            emptyTitle="No roles found"
          />
        </WidgetCard>
      )}

      {activeTab === 'permissions' && (
        <WidgetCard
          title="Permission Management"
          subtitle="Permission keys define the actions available in each application module."
        >
          <DataTable
            data={PERMISSIONS}
            columns={PERMISSION_COLUMNS}
            getRowId={(permission) => permission.id}
            searchPlaceholder="Search permissions..."
            pageSize={7}
          />
        </WidgetCard>
      )}

      {activeTab === 'mappings' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <WidgetCard
            title={`Role-Permission Mapping · ${activeRole?.name ?? 'Role'}`}
            subtitle="Select a role, then grant or revoke permissions by module."
          >
            {!activeRole ? (
              <Alert variant="warning" title="No role selected">Create or select a role before assigning permissions.</Alert>
            ) : PERMISSIONS.reduce<string[]>((modules, permission) =>
              modules.includes(permission.module) ? modules : [...modules, permission.module],
            []).map((module) => (
              <div key={module} className="border-b border-border/60 py-3 last:border-0">
                <h4 className="mb-3 text-xs font-semibold text-foreground">{module}</h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PERMISSIONS.filter((permission) => permission.module === module).map((permission) => (
                    <CheckboxField
                      key={permission.id}
                      id={`role-${activeRole.id}-${permission.id}`}
                      label={`${permission.action} access`}
                      description={permission.id}
                      checked={activeRole.permissions.includes(permission.id)}
                      onCheckedChange={(checked) =>
                        updateRolePermissions(activeRole.id, permission.id, checked)
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </WidgetCard>

          <WidgetCard
            title="User-Role Mapping"
            subtitle="Assign one or multiple roles to each user."
          >
            <div className="space-y-4">
              {users.map((user) => (
                <div key={user.id} className="rounded-lg border border-border p-4">
                  <div className="mb-3">
                    <p className="text-sm font-medium text-foreground">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  {roles.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Create a role to assign access.</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {roles.map((role) => (
                        <CheckboxField
                          key={role.id}
                          id={`user-${user.id}-${role.id}`}
                          label={role.name}
                          checked={user.roles.includes(role.id)}
                          onCheckedChange={(checked) =>
                            updateUserRole(user.id, role.id, checked)
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </WidgetCard>
        </div>
      )}

      {activeTab === 'policies' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <WidgetCard
              title="Protected Routes"
              subtitle="Route access is granted only when the selected role has its required permission."
            >
              <DataTable
                data={ROUTES}
                columns={[
                  { id: 'path', header: 'Route', accessorKey: 'path' },
                  { id: 'permission', header: 'Required Permission', accessorKey: 'permission' },
                  {
                    id: 'access',
                    header: 'Access',
                    accessorFn: (route) => (
                      <StatusBadge
                        status={hasPermission(activePermissions, route.permission) ? 'active' : 'rejected'}
                        label={hasPermission(activePermissions, route.permission) ? 'Allowed' : 'Denied'}
                        size="sm"
                      />
                    ),
                  },
                  {
                    id: 'check',
                    header: 'Preview',
                    accessorFn: (route) => (
                      <Button size="sm" variant="outline" onClick={() => setAttemptedRoute(route)}>
                        Check route
                      </Button>
                    ),
                  },
                ]}
                getRowId={(route) => route.id}
                searchable={false}
                paginated={false}
              />
            </WidgetCard>

            <WidgetCard
              title="Menu Permissions"
              subtitle="Navigation items appear only when the selected role has the required permission."
            >
              <div className="space-y-2">
                {MENU_ITEMS.map((item) => {
                  const visible = hasPermission(activePermissions, item.permission);
                  return (
                    <div key={item.label} className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.label}</p>
                        <p className="text-[11px] text-muted-foreground">{item.permission}</p>
                      </div>
                      <StatusBadge status={visible ? 'active' : 'inactive'} label={visible ? 'Visible' : 'Hidden'} size="sm" />
                    </div>
                  );
                })}
              </div>
            </WidgetCard>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <WidgetCard
              title="Module-Level Permission"
              subtitle="Enable or remove all access to a module for the selected role."
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {['Dashboard', 'Users', 'Roles', 'Permissions', 'Reports', 'Settings', 'Files'].map((module) => {
                  const modulePermissions = PERMISSIONS.filter(
                    (permission) => permission.module === module,
                  );
                  const enabled = modulePermissions.some((permission) =>
                    activePermissions.includes(permission.id),
                  );
                  return (
                    <CheckboxField
                      key={module}
                      id={`module-${activeRoleId}-${module}`}
                      label={module}
                      description={enabled ? 'Module access enabled' : 'Module access disabled'}
                      checked={enabled}
                      disabled={!activeRole}
                      onCheckedChange={(checked) => toggleModule(module, checked)}
                    />
                  );
                })}
              </div>
            </WidgetCard>

            <WidgetCard
              title="Action-Level Permission"
              subtitle="Control create, read, update, and delete actions independently."
            >
              <div className="space-y-4">
                {['Users', 'Reports', 'Settings', 'Files'].map((module) => {
                  const modulePermissions = PERMISSIONS.filter(
                    (permission) => permission.module === module,
                  );
                  return (
                    <div key={module}>
                      <h4 className="mb-2 text-xs font-semibold text-foreground">{module}</h4>
                      <div className="flex flex-wrap gap-x-5 gap-y-3">
                        {modulePermissions.map((permission) => (
                          <CheckboxField
                            key={permission.id}
                            id={`action-${activeRoleId}-${permission.id}`}
                            label={permission.action}
                            checked={activePermissions.includes(permission.id)}
                            disabled={!activeRole}
                            onCheckedChange={(checked) =>
                              activeRole && updateRolePermissions(activeRole.id, permission.id, checked)
                            }
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </WidgetCard>
          </div>

          <WidgetCard
            title="Access Denied Page"
            subtitle="Preview the response for a protected route using the selected role."
          >
            {attemptedRoute && allowedRoute ? (
              <Alert variant="success" title="Access granted">
                {activeRole?.name} can open {attemptedRoute.path} ({attemptedRoute.permission}).
              </Alert>
            ) : (
              <Alert variant="destructive" title="Access denied">
                {activeRole?.name ?? 'This role'} cannot open {attemptedRoute?.path ?? 'this page'}.
                Required permission: {attemptedRoute?.permission ?? 'unknown'}. Contact an administrator if access is needed.
              </Alert>
            )}
          </WidgetCard>
        </div>
      )}
    </div>
  );
}
