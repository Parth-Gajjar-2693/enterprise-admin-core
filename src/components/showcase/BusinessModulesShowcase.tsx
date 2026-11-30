import { useState } from 'react';
import {
  Building2,
  Bell,
  BriefcaseBusiness,
  CircleUserRound,
  FileClock,
  KeyRound,
  LayoutDashboard,
  MapPin,
  Network,
  Plus,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AppTabs } from '@/components/navigation/AppTabs';
import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { StatCard } from '@/components/data-display/StatCard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { ProgressBar } from '@/components/feedback/ProgressBar';
import { CheckboxField } from '@/components/forms/CheckboxField';
import { TextInput } from '@/components/forms/TextInput';
import { SwitchField } from '@/components/forms/SwitchField';
import { Button } from '@/components/ui/button';
import { notify } from '@/components/feedback/Toast';

type ModuleId =
  | 'dashboard'
  | 'users'
  | 'roles'
  | 'permissions'
  | 'companies'
  | 'departments'
  | 'branches'
  | 'company-settings'
  | 'general-settings'
  | 'notifications'
  | 'activity-logs'
  | 'profile';

interface BusinessUser extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'pending' | 'inactive';
}

interface CompanyRecord extends Record<string, unknown> {
  id: string;
  name: string;
  industry: string;
  users: number;
  status: 'active' | 'inactive';
}

interface DepartmentRecord extends Record<string, unknown> {
  id: string;
  name: string;
  company: string;
  manager: string;
  members: number;
}

interface BranchRecord extends Record<string, unknown> {
  id: string;
  name: string;
  company: string;
  location: string;
  status: 'active' | 'inactive';
}

interface RoleRecord extends Record<string, unknown> {
  id: string;
  name: string;
  description: string;
  users: number;
  type: 'System' | 'Custom';
}

interface PermissionRecord extends Record<string, unknown> {
  id: string;
  permission: string;
  module: string;
  access: string;
}

interface NotificationRecord extends Record<string, unknown> {
  id: string;
  title: string;
  category: string;
  date: string;
  read: boolean;
}

interface ActivityRecord extends Record<string, unknown> {
  id: string;
  actor: string;
  action: string;
  target: string;
  date: string;
  status: 'success' | 'pending';
}

const BUSINESS_MODULES: {
  id: ModuleId;
  label: string;
  icon: LucideIcon;
  description: string;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Business statistics, summaries, and configurable widgets.' },
  { id: 'users', label: 'User Management', icon: Users, description: 'Create, view, update, activate, and manage application users.' },
  { id: 'roles', label: 'Role Management', icon: Shield, description: 'Create and manage roles such as Admin, Manager, and Employee.' },
  { id: 'permissions', label: 'Permission Management', icon: KeyRound, description: 'Assign module-level and action-level permissions.' },
  { id: 'companies', label: 'Company Management', icon: Building2, description: 'Create, view, update, and manage multiple companies.' },
  { id: 'departments', label: 'Department Management', icon: Network, description: 'Create and manage departments within a company.' },
  { id: 'branches', label: 'Branch Management', icon: MapPin, description: 'Manage multiple branches or office locations.' },
  { id: 'company-settings', label: 'Company Settings', icon: BriefcaseBusiness, description: 'Manage company name, logo, address, contact details, and preferences.' },
  { id: 'general-settings', label: 'General Settings', icon: Settings, description: 'Manage common application settings.' },
  { id: 'notifications', label: 'Notification Management', icon: Bell, description: 'Display system notifications and notification history.' },
  { id: 'activity-logs', label: 'Activity Logs', icon: FileClock, description: 'Track important user activities and actions.' },
  { id: 'profile', label: 'Profile Management', icon: CircleUserRound, description: 'Manage user profile information and preferences.' },
];

const INITIAL_USERS: BusinessUser[] = [
  { id: 'USR-101', name: 'Sarah Connor', email: 'sarah.connor@cyberdyne.com', role: 'Administrator', department: 'Engineering', status: 'active' },
  { id: 'USR-102', name: 'Alex Murphy', email: 'alex.murphy@omnicorp.com', role: 'Manager', department: 'Operations', status: 'active' },
  { id: 'USR-103', name: 'Ellen Ripley', email: 'ripley@weyland-yutani.com', role: 'Employee', department: 'Research', status: 'pending' },
  { id: 'USR-104', name: 'Rick Deckard', email: 'deckard@tyrell.corp', role: 'Employee', department: 'Finance', status: 'inactive' },
];

const INITIAL_COMPANIES: CompanyRecord[] = [
  { id: 'CMP-001', name: 'Cyberdyne Systems', industry: 'Technology', users: 128, status: 'active' },
  { id: 'CMP-002', name: 'Weyland-Yutani', industry: 'Manufacturing', users: 86, status: 'active' },
  { id: 'CMP-003', name: 'Tyrell Corporation', industry: 'Research', users: 42, status: 'inactive' },
];

const INITIAL_DEPARTMENTS: DepartmentRecord[] = [
  { id: 'DEP-001', name: 'Engineering', company: 'Cyberdyne Systems', manager: 'Sarah Connor', members: 32 },
  { id: 'DEP-002', name: 'Operations', company: 'Weyland-Yutani', manager: 'Alex Murphy', members: 24 },
  { id: 'DEP-003', name: 'Research', company: 'Tyrell Corporation', manager: 'Ellen Ripley', members: 18 },
];

const INITIAL_BRANCHES: BranchRecord[] = [
  { id: 'BR-001', name: 'San Francisco HQ', company: 'Cyberdyne Systems', location: 'San Francisco, US', status: 'active' },
  { id: 'BR-002', name: 'London Office', company: 'Weyland-Yutani', location: 'London, UK', status: 'active' },
  { id: 'BR-003', name: 'Tokyo Lab', company: 'Tyrell Corporation', location: 'Tokyo, JP', status: 'inactive' },
];

const INITIAL_ROLES: RoleRecord[] = [
  { id: 'ROLE-001', name: 'Administrator', description: 'Full access to company workspaces.', users: 4, type: 'System' },
  { id: 'ROLE-002', name: 'Manager', description: 'Manage users and department operations.', users: 12, type: 'System' },
  { id: 'ROLE-003', name: 'Employee', description: 'Standard application access.', users: 240, type: 'System' },
];

const PERMISSIONS: PermissionRecord[] = [
  { id: 'PER-001', permission: 'users:read', module: 'Users', access: 'Read' },
  { id: 'PER-002', permission: 'users:create', module: 'Users', access: 'Create' },
  { id: 'PER-003', permission: 'users:update', module: 'Users', access: 'Update' },
  { id: 'PER-004', permission: 'companies:manage', module: 'Companies', access: 'Manage' },
  { id: 'PER-005', permission: 'reports:export', module: 'Reports', access: 'Export' },
  { id: 'PER-006', permission: 'settings:update', module: 'Settings', access: 'Update' },
];

const INITIAL_PERMISSION_ASSIGNMENTS: Record<string, string[]> = {
  'ROLE-001': PERMISSIONS.map(({ permission }) => permission),
  'ROLE-002': ['users:read', 'users:create', 'users:update'],
  'ROLE-003': ['users:read'],
};

const INITIAL_NOTIFICATIONS: NotificationRecord[] = [
  { id: 'NTF-001', title: 'New user invited to Engineering', category: 'Users', date: 'Today, 10:42 AM', read: false },
  { id: 'NTF-002', title: 'Company settings were updated', category: 'Settings', date: 'Today, 9:15 AM', read: false },
  { id: 'NTF-003', title: 'Weekly activity summary is ready', category: 'Reports', date: 'Yesterday', read: true },
];

const ACTIVITY_LOGS: ActivityRecord[] = [
  { id: 'LOG-1082', actor: 'Sarah Connor', action: 'Updated company settings', target: 'Cyberdyne Systems', date: 'Today, 10:42 AM', status: 'success' },
  { id: 'LOG-1081', actor: 'Alex Murphy', action: 'Invited a user', target: 'Ellen Ripley', date: 'Today, 9:15 AM', status: 'success' },
  { id: 'LOG-1080', actor: 'System', action: 'Generated weekly report', target: 'Operations', date: 'Yesterday', status: 'success' },
  { id: 'LOG-1079', actor: 'Rick Deckard', action: 'Requested access', target: 'Reports', date: 'Yesterday', status: 'pending' },
];

export function BusinessModulesShowcase() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [users, setUsers] = useState(INITIAL_USERS);
  const [companies, setCompanies] = useState(INITIAL_COMPANIES);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [permissionAssignments, setPermissionAssignments] = useState(INITIAL_PERMISSION_ASSIGNMENTS);
  const [selectedPermissionRoleId, setSelectedPermissionRoleId] = useState('ROLE-001');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [companySettings, setCompanySettings] = useState({
    name: 'Cyberdyne Systems',
    logo: 'https://example.com/cyberdyne-logo.svg',
    address: '101 Innovation Drive, San Francisco, CA',
    email: 'admin@cyberdyne.com',
    phone: '+1 (415) 555-0198',
  });
  const [profile, setProfile] = useState({
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdyne.com',
    department: 'Engineering',
    phone: '+1 (415) 555-0101',
  });
  const [generalSettings, setGeneralSettings] = useState({
    compactNavigation: false,
    sessionNotifications: true,
    weeklyDigest: true,
    maintenanceNotices: true,
    companyAnnouncements: true,
  });
  const [dashboardWidgets, setDashboardWidgets] = useState({
    workspaceOverview: true,
    recentActivity: true,
  });

  const currentModule = BUSINESS_MODULES.find((module) => module.id === activeModule)!;
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const selectedPermissionRole = roles.find((role) => role.id === selectedPermissionRoleId) ?? roles[0];
  const selectedRolePermissions = permissionAssignments[selectedPermissionRole?.id ?? ''] ?? [];

  const userColumns: DataTableColumn<BusinessUser>[] = [
    { id: 'name', header: 'User', accessorFn: (user) => <div><p className="font-medium text-foreground">{user.name}</p><p className="text-[11px] text-muted-foreground">{user.email}</p></div> },
    { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
    { id: 'department', header: 'Department', accessorKey: 'department', sortable: true },
    { id: 'status', header: 'Status', accessorFn: (user) => <StatusBadge status={user.status} size="sm" /> },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (user) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setUsers((currentUsers) =>
              currentUsers.map((currentUser) =>
                currentUser.id === user.id
                  ? { ...currentUser, status: currentUser.status === 'active' ? 'inactive' : 'active' }
                  : currentUser,
              ),
            )
          }
        >
          {user.status === 'active' ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  const companyColumns: DataTableColumn<CompanyRecord>[] = [
    { id: 'name', header: 'Company', accessorKey: 'name', sortable: true },
    { id: 'industry', header: 'Industry', accessorKey: 'industry', sortable: true },
    { id: 'users', header: 'Users', accessorKey: 'users', sortable: true },
    { id: 'status', header: 'Status', accessorFn: (company) => <StatusBadge status={company.status} size="sm" /> },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (company) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setCompanies((current) =>
              current.map((item) =>
                item.id === company.id
                  ? { ...item, status: item.status === 'active' ? 'inactive' : 'active' }
                  : item,
              ),
            )
          }
        >
          {company.status === 'active' ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  const departmentColumns: DataTableColumn<DepartmentRecord>[] = [
    { id: 'name', header: 'Department', accessorKey: 'name', sortable: true },
    { id: 'company', header: 'Company', accessorKey: 'company' },
    { id: 'manager', header: 'Manager', accessorKey: 'manager' },
    { id: 'members', header: 'Members', accessorKey: 'members', sortable: true },
  ];

  const branchColumns: DataTableColumn<BranchRecord>[] = [
    { id: 'name', header: 'Branch', accessorKey: 'name', sortable: true },
    { id: 'company', header: 'Company', accessorKey: 'company' },
    { id: 'location', header: 'Location', accessorKey: 'location' },
    { id: 'status', header: 'Status', accessorFn: (branch) => <StatusBadge status={branch.status} size="sm" /> },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (branch) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setBranches((current) =>
              current.map((item) =>
                item.id === branch.id
                  ? { ...item, status: item.status === 'active' ? 'inactive' : 'active' }
                  : item,
              ),
            )
          }
        >
          {branch.status === 'active' ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  const roleColumns: DataTableColumn<RoleRecord>[] = [
    { id: 'name', header: 'Role', accessorKey: 'name', sortable: true },
    { id: 'description', header: 'Description', accessorKey: 'description' },
    { id: 'users', header: 'Users', accessorKey: 'users' },
    { id: 'type', header: 'Type', accessorFn: (role) => <StatusBadge status={role.type === 'System' ? 'active' : 'pending'} label={role.type} size="sm" /> },
  ];

  const permissionColumns: DataTableColumn<PermissionRecord>[] = [
    { id: 'permission', header: 'Permission Key', accessorKey: 'permission' },
    { id: 'module', header: 'Module', accessorKey: 'module', sortable: true },
    { id: 'access', header: 'Access Level', accessorKey: 'access' },
  ];

  const notificationColumns: DataTableColumn<NotificationRecord>[] = [
    {
      id: 'title',
      header: 'Notification',
      accessorFn: (notification) => (
        <div>
          <p className="font-medium text-foreground">{notification.title}</p>
          <p className="text-[11px] text-muted-foreground">{notification.category}</p>
        </div>
      ),
    },
    { id: 'date', header: 'Date', accessorKey: 'date' },
    { id: 'read', header: 'Status', accessorFn: (notification) => <StatusBadge status={notification.read ? 'active' : 'pending'} label={notification.read ? 'Read' : 'Unread'} size="sm" /> },
    {
      id: 'action',
      header: 'Action',
      accessorFn: (notification) => (
        <Button
          size="sm"
          variant="outline"
          disabled={notification.read}
          onClick={() =>
            setNotifications((current) =>
              current.map((item) =>
                item.id === notification.id ? { ...item, read: true } : item,
              ),
            )
          }
        >
          {notification.read ? 'Read' : 'Mark read'}
        </Button>
      ),
    },
  ];

  const activityColumns: DataTableColumn<ActivityRecord>[] = [
    { id: 'actor', header: 'Actor', accessorKey: 'actor', sortable: true },
    { id: 'action', header: 'Activity', accessorKey: 'action' },
    { id: 'target', header: 'Target', accessorKey: 'target' },
    { id: 'date', header: 'Date', accessorKey: 'date' },
    { id: 'status', header: 'Status', accessorFn: (activity) => <StatusBadge status={activity.status} size="sm" /> },
  ];

  const addUser = () => {
    const number = users.length + 1;
    setUsers((currentUsers) => [
      ...currentUsers,
      {
        id: `USR-${String(100 + number).padStart(3, '0')}`,
        name: `New User ${number}`,
        email: `new.user${number}@example.com`,
        role: 'Employee',
        department: 'Unassigned',
        status: 'pending',
      },
    ]);
    notify.success('User invitation created', {
      description: 'The new user has been added with pending status.',
    });
  };

  const addCompany = () => {
    const number = companies.length + 1;
    setCompanies((currentCompanies) => [
      ...currentCompanies,
      {
        id: `CMP-${String(number).padStart(3, '0')}`,
        name: `New Company ${number}`,
        industry: 'Unspecified',
        users: 0,
        status: 'active',
      },
    ]);
    notify.success('Company added');
  };

  const addDepartment = () => {
    const number = departments.length + 1;
    setDepartments((currentDepartments) => [
      ...currentDepartments,
      {
        id: `DEP-${String(number).padStart(3, '0')}`,
        name: `New Department ${number}`,
        company: companySettings.name,
        manager: 'Unassigned',
        members: 0,
      },
    ]);
    notify.success('Department added');
  };

  const addBranch = () => {
    const number = branches.length + 1;
    setBranches((currentBranches) => [
      ...currentBranches,
      {
        id: `BR-${String(number).padStart(3, '0')}`,
        name: `New Branch ${number}`,
        company: companySettings.name,
        location: 'Location not set',
        status: 'active',
      },
    ]);
    notify.success('Branch added');
  };

  const addRole = () => {
    const number = roles.length + 1;
    const roleId = `ROLE-${String(number).padStart(3, '0')}`;
    setRoles((currentRoles) => [
      ...currentRoles,
      {
        id: roleId,
        name: `Custom Role ${number}`,
        description: 'Configure permissions for this role.',
        users: 0,
        type: 'Custom',
      },
    ]);
    setPermissionAssignments((current) => ({ ...current, [roleId]: [] }));
    setSelectedPermissionRoleId(roleId);
    notify.success('Custom role added');
  };

  const updatePermissionAssignment = (permission: string, checked: boolean) => {
    if (!selectedPermissionRole) return;
    setPermissionAssignments((current) => {
      const currentPermissions = current[selectedPermissionRole.id] ?? [];
      const permissions = checked
        ? [...new Set([...currentPermissions, permission])]
        : currentPermissions.filter((item) => item !== permission);
      return { ...current, [selectedPermissionRole.id]: permissions };
    });
  };

  const updateCompanySetting = (field: keyof typeof companySettings, value: string) => {
    setCompanySettings((current) => ({ ...current, [field]: value }));
  };

  const updateProfile = (field: keyof typeof profile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const saveSettings = (label: string) => {
    notify.success(`${label} saved`, {
      description: 'Changes are saved in this interactive demo.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <BriefcaseBusiness className="size-5 text-primary" aria-hidden="true" />
          <h2 className="text-xl font-semibold tracking-tight">Shared Business Modules</h2>
        </div>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Common business areas for managing users, organizations, access, settings, and operational activity.
          These screens use sample data and local state.
        </p>
      </div>

      <AppTabs
        variant="pills"
        className="flex-wrap"
        value={activeModule}
        onChange={(value) => setActiveModule(value as ModuleId)}
        tabs={BUSINESS_MODULES.map((module) => ({
          id: module.id,
          label: module.label,
          icon: module.icon,
        }))}
      />

      <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/20 p-4">
        <currentModule.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-foreground">{currentModule.label}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{currentModule.description}</p>
        </div>
      </div>

      {activeModule === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Companies" value={companies.length} icon={Building2} description="Across your workspace" />
            <StatCard title="Active Users" value={users.filter((user) => user.status === 'active').length} icon={Users} description={`of ${users.length} total users`} />
            <StatCard title="Departments" value={departments.length} icon={Network} description="Organization units" />
            <StatCard title="Unread Notifications" value={unreadCount} icon={Bell} description="Needs your attention" />
          </div>
          <WidgetCard title="Dashboard Widgets" subtitle="Choose which summary widgets appear on your dashboard.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SwitchField
                label="Workspace overview"
                description="Show onboarding, profile, and storage summaries."
                checked={dashboardWidgets.workspaceOverview}
                onCheckedChange={(checked) => setDashboardWidgets((current) => ({ ...current, workspaceOverview: checked }))}
              />
              <SwitchField
                label="Recent activity"
                description="Show the latest actions across your workspace."
                checked={dashboardWidgets.recentActivity}
                onCheckedChange={(checked) => setDashboardWidgets((current) => ({ ...current, recentActivity: checked }))}
              />
            </div>
          </WidgetCard>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {dashboardWidgets.workspaceOverview && (
              <WidgetCard title="Workspace Overview" subtitle="At-a-glance view of your business modules">
                <div className="space-y-5">
                  <ProgressBar value={78} label="User onboarding" showValue variant="success" />
                  <ProgressBar value={64} label="Profile completion" showValue variant="default" />
                  <ProgressBar value={42} label="Storage usage" showValue variant="info" />
                </div>
              </WidgetCard>
            )}
            {dashboardWidgets.recentActivity && (
              <WidgetCard title="Recent Activity" subtitle="Latest important actions in your workspace">
                <div className="space-y-4">
                  {ACTIVITY_LOGS.slice(0, 3).map((activity) => (
                    <div key={activity.id} className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-xs font-medium text-foreground">{activity.action}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{activity.actor} · {activity.target}</p>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{activity.date}</span>
                    </div>
                  ))}
                </div>
              </WidgetCard>
            )}
          </div>
        </div>
      )}

      {activeModule === 'users' && (
        <WidgetCard
          title="User Management"
          subtitle="Manage application users and activate or deactivate accounts."
          action={<Button size="sm" onClick={addUser}><Plus className="size-3.5" />Invite user</Button>}
        >
          <DataTable data={users} columns={userColumns} getRowId={(user) => user.id} searchPlaceholder="Search users..." />
        </WidgetCard>
      )}

      {activeModule === 'roles' && (
        <WidgetCard
          title="Role Management"
          subtitle="Review system roles and create custom roles for your organization."
          action={<Button size="sm" onClick={addRole}><Plus className="size-3.5" />Create role</Button>}
        >
          <DataTable data={roles} columns={roleColumns} getRowId={(role) => role.id} searchPlaceholder="Search roles..." />
        </WidgetCard>
      )}

      {activeModule === 'permissions' && (
        <div className="space-y-6">
          <WidgetCard
            title="Permission Assignment"
            subtitle="Select a role and grant module-level or action-level access."
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                Role
                <select
                  aria-label="Select role for permission assignment"
                  value={selectedPermissionRole?.id ?? ''}
                  onChange={(event) => setSelectedPermissionRoleId(event.target.value)}
                  className="h-9 min-w-40 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                >
                  {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
              </label>
              <StatusBadge
                status={selectedRolePermissions.length ? 'active' : 'inactive'}
                label={`${selectedRolePermissions.length} permissions assigned`}
                size="sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {PERMISSIONS.map((permission) => (
                <CheckboxField
                  key={permission.id}
                  id={`business-permission-${selectedPermissionRole?.id}-${permission.id}`}
                  label={`${permission.module} · ${permission.access}`}
                  description={permission.permission}
                  checked={selectedRolePermissions.includes(permission.permission)}
                  disabled={!selectedPermissionRole}
                  onCheckedChange={(checked) => updatePermissionAssignment(permission.permission, checked)}
                />
              ))}
            </div>
          </WidgetCard>
          <WidgetCard
            title="Permission Catalog"
            subtitle="Available module-level and action-level permission definitions."
          >
            <DataTable data={PERMISSIONS} columns={permissionColumns} getRowId={(permission) => permission.id} searchPlaceholder="Search permissions..." />
          </WidgetCard>
        </div>
      )}

      {activeModule === 'companies' && (
        <WidgetCard
          title="Company Management"
          subtitle="Maintain multiple companies and see their workspace status."
          action={<Button size="sm" onClick={addCompany}><Plus className="size-3.5" />Add company</Button>}
        >
          <DataTable data={companies} columns={companyColumns} getRowId={(company) => company.id} searchPlaceholder="Search companies..." />
        </WidgetCard>
      )}

      {activeModule === 'departments' && (
        <WidgetCard
          title="Department Management"
          subtitle="Organize people into company departments and assign managers."
          action={<Button size="sm" onClick={addDepartment}><Plus className="size-3.5" />Add department</Button>}
        >
          <DataTable data={departments} columns={departmentColumns} getRowId={(department) => department.id} searchPlaceholder="Search departments..." />
        </WidgetCard>
      )}

      {activeModule === 'branches' && (
        <WidgetCard
          title="Branch Management"
          subtitle="Manage office locations associated with each company."
          action={<Button size="sm" onClick={addBranch}><Plus className="size-3.5" />Add branch</Button>}
        >
          <DataTable data={branches} columns={branchColumns} getRowId={(branch) => branch.id} searchPlaceholder="Search branches..." />
        </WidgetCard>
      )}

      {activeModule === 'company-settings' && (
        <WidgetCard
          title="Company Settings"
          subtitle="Update company identity, contact information, and preferences."
          footer="Settings in this showcase are saved locally for demonstration."
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
            <TextInput label="Company name" value={companySettings.name} onChange={(event) => updateCompanySetting('name', event.target.value)} />
            <TextInput label="Logo URL" value={companySettings.logo} onChange={(event) => updateCompanySetting('logo', event.target.value)} />
            <TextInput label="Address" value={companySettings.address} onChange={(event) => updateCompanySetting('address', event.target.value)} />
            <TextInput label="Contact email" type="email" value={companySettings.email} onChange={(event) => updateCompanySetting('email', event.target.value)} />
            <TextInput label="Phone number" value={companySettings.phone} onChange={(event) => updateCompanySetting('phone', event.target.value)} />
          </div>
          <div className="mt-6 border-t border-border pt-5">
            <SwitchField
              label="Allow company-wide announcements"
              description="Company administrators can send announcements to all members."
              checked={generalSettings.companyAnnouncements}
              onCheckedChange={(checked) => setGeneralSettings((current) => ({ ...current, companyAnnouncements: checked }))}
            />
          </div>
          <div className="mt-5 flex justify-end">
            <Button
              onClick={() => {
                setCompanies((current) =>
                  current.map((company) =>
                    company.id === 'CMP-001'
                      ? { ...company, name: companySettings.name }
                      : company,
                  ),
                );
                saveSettings('Company settings');
              }}
            >
              Save company settings
            </Button>
          </div>
        </WidgetCard>
      )}

      {activeModule === 'general-settings' && (
        <WidgetCard
          title="General Settings"
          subtitle="Configure common application behavior and personal workspace preferences."
          footer="Preference changes apply to this demo session."
        >
          <div className="divide-y divide-border/60">
            <SwitchField
              className="py-4"
              label="Compact navigation"
              description="Use a denser navigation layout to keep more items visible."
              checked={generalSettings.compactNavigation}
              onCheckedChange={(checked) => setGeneralSettings((current) => ({ ...current, compactNavigation: checked }))}
            />
            <SwitchField
              className="py-4"
              label="Session notifications"
              description="Receive notifications about important account and session changes."
              checked={generalSettings.sessionNotifications}
              onCheckedChange={(checked) => setGeneralSettings((current) => ({ ...current, sessionNotifications: checked }))}
            />
            <SwitchField
              className="py-4"
              label="Weekly summary email"
              description="Get a weekly digest of activity and workspace updates."
              checked={generalSettings.weeklyDigest}
              onCheckedChange={(checked) => setGeneralSettings((current) => ({ ...current, weeklyDigest: checked }))}
            />
            <SwitchField
              className="py-4"
              label="Maintenance announcements"
              description="Show planned maintenance notices for your organization."
              checked={generalSettings.maintenanceNotices}
              onCheckedChange={(checked) => setGeneralSettings((current) => ({ ...current, maintenanceNotices: checked }))}
            />
          </div>
          <div className="mt-5 flex justify-end">
            <Button onClick={() => saveSettings('General settings')}>Save preferences</Button>
          </div>
        </WidgetCard>
      )}

      {activeModule === 'notifications' && (
        <WidgetCard
          title="Notification Management"
          subtitle={`${unreadCount} unread notification${unreadCount === 1 ? '' : 's'} in your notification history.`}
          action={
            <Button
              size="sm"
              variant="outline"
              disabled={unreadCount === 0}
              onClick={() => setNotifications((current) => current.map((item) => ({ ...item, read: true })))}
            >
              Mark all read
            </Button>
          }
        >
          <DataTable data={notifications} columns={notificationColumns} getRowId={(notification) => notification.id} searchPlaceholder="Search notifications..." />
        </WidgetCard>
      )}

      {activeModule === 'activity-logs' && (
        <WidgetCard
          title="Activity Logs"
          subtitle="Review important user actions and system events for your workspace."
        >
          <DataTable data={ACTIVITY_LOGS} columns={activityColumns} getRowId={(activity) => activity.id} searchPlaceholder="Search activity..." />
        </WidgetCard>
      )}

      {activeModule === 'profile' && (
        <WidgetCard
          title="Profile Management"
          subtitle="Keep your personal profile and contact information up to date."
          footer="Your profile is shown to teammates across your workspaces."
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
            <TextInput label="Full name" value={profile.name} onChange={(event) => updateProfile('name', event.target.value)} />
            <TextInput label="Email address" type="email" value={profile.email} onChange={(event) => updateProfile('email', event.target.value)} />
            <TextInput label="Department" value={profile.department} onChange={(event) => updateProfile('department', event.target.value)} />
            <TextInput label="Phone number" value={profile.phone} onChange={(event) => updateProfile('phone', event.target.value)} />
          </div>
          <div className="mt-5 flex justify-end">
            <Button onClick={() => saveSettings('Profile')}>Save profile</Button>
          </div>
        </WidgetCard>
      )}
    </div>
  );
}
