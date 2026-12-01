import { useState } from 'react';
import {
  Building2,
  Bell,
  BriefcaseBusiness,
  ArrowUpRight,
  CalendarDays,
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
import { TableActions } from '@/components/data-display/TableActions';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { ProgressBar } from '@/components/feedback/ProgressBar';
import { CheckboxField } from '@/components/forms/CheckboxField';
import { FormActions } from '@/components/forms/FormActions';
import { SelectDropdown } from '@/components/forms/SelectDropdown';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextInput } from '@/components/forms/TextInput';
import { SwitchField } from '@/components/forms/SwitchField';
import { ConfirmDialog, Modal } from '@/components/overlay';
import { Button } from '@/components/ui/button';
import { notify } from '@/components/feedback/Toast';

export type BusinessModuleId =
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

export interface BusinessModulesShowcaseProps {
  activeModule?: BusinessModuleId;
  onActiveModuleChange?: (module: BusinessModuleId) => void;
  presentation?: 'showcase' | 'workspace';
  userName?: string;
}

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

type EditableEntity =
  | 'user'
  | 'company'
  | 'department'
  | 'branch'
  | 'role'
  | 'permission'
  | 'notification';

interface EntityFormField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'number';
  required?: boolean;
  multiline?: boolean;
  options?: { label: string; value: string }[];
}

interface EntityFormState {
  entity: EditableEntity;
  recordId?: string;
  values: Record<string, string>;
}

interface DeleteTarget {
  entity: EditableEntity;
  id: string;
  label: string;
}

const ENTITY_LABELS: Record<EditableEntity, string> = {
  user: 'user',
  company: 'company',
  department: 'department',
  branch: 'branch',
  role: 'role',
  permission: 'permission',
  notification: 'notification',
};

const ENTITY_FORM_FIELDS: Record<EditableEntity, EntityFormField[]> = {
  user: [
    { name: 'name', label: 'Full name', required: true },
    { name: 'email', label: 'Email address', type: 'email', required: true },
    { name: 'role', label: 'Role', required: true },
    { name: 'department', label: 'Department', required: true },
    {
      name: 'status',
      label: 'Status',
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Pending', value: 'pending' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
  ],
  company: [
    { name: 'name', label: 'Company name', required: true },
    { name: 'industry', label: 'Industry', required: true },
    { name: 'users', label: 'Team members', type: 'number', required: true },
    {
      name: 'status',
      label: 'Status',
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
  ],
  department: [
    { name: 'name', label: 'Department name', required: true },
    { name: 'company', label: 'Company', required: true },
    { name: 'manager', label: 'Department manager', required: true },
    { name: 'members', label: 'Team members', type: 'number', required: true },
  ],
  branch: [
    { name: 'name', label: 'Branch name', required: true },
    { name: 'company', label: 'Company', required: true },
    { name: 'location', label: 'Location', required: true },
    {
      name: 'status',
      label: 'Status',
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
  ],
  role: [
    { name: 'name', label: 'Role name', required: true },
    { name: 'description', label: 'Description', required: true, multiline: true },
  ],
  permission: [
    { name: 'permission', label: 'Permission key', required: true },
    { name: 'module', label: 'Module', required: true },
    { name: 'access', label: 'Access level', required: true },
  ],
  notification: [
    { name: 'title', label: 'Notification title', required: true },
    { name: 'category', label: 'Category', required: true },
  ],
};

const BUSINESS_MODULES: {
  id: BusinessModuleId;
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
  { id: 'USR-ADMIN-01', name: 'Nstack Admin', email: 'admin@nstacksoftech.com', role: 'Administrator', department: 'Operations', status: 'active' },
  { id: 'USR-102', name: 'Aarav Mehta', email: 'aarav.mehta@nstacksoftech.com', role: 'Manager', department: 'Engineering', status: 'active' },
  { id: 'USR-103', name: 'Priya Shah', email: 'priya.shah@nstacksoftech.com', role: 'HR Manager', department: 'People Operations', status: 'active' },
  { id: 'USR-104', name: 'Rohan Desai', email: 'rohan.desai@nstacksoftech.com', role: 'Employee', department: 'Finance', status: 'pending' },
];

const INITIAL_COMPANIES: CompanyRecord[] = [
  { id: 'CMP-001', name: 'NSTACK SOFTECH', industry: 'Software & Technology', users: 42, status: 'active' },
  { id: 'CMP-002', name: 'NSTACK Digital Services', industry: 'IT Services', users: 26, status: 'active' },
  { id: 'CMP-003', name: 'NSTACK Labs', industry: 'Product Research', users: 12, status: 'inactive' },
];

const INITIAL_DEPARTMENTS: DepartmentRecord[] = [
  { id: 'DEP-001', name: 'Engineering', company: 'NSTACK SOFTECH', manager: 'Aarav Mehta', members: 32 },
  { id: 'DEP-002', name: 'Operations', company: 'NSTACK SOFTECH', manager: 'Nstack Admin', members: 24 },
  { id: 'DEP-003', name: 'People Operations', company: 'NSTACK Digital Services', manager: 'Priya Shah', members: 18 },
];

const INITIAL_BRANCHES: BranchRecord[] = [
  { id: 'BR-001', name: 'Pune Headquarters', company: 'NSTACK SOFTECH', location: 'Pune, India', status: 'active' },
  { id: 'BR-002', name: 'Bengaluru Office', company: 'NSTACK Digital Services', location: 'Bengaluru, India', status: 'active' },
  { id: 'BR-003', name: 'Mumbai Office', company: 'NSTACK Labs', location: 'Mumbai, India', status: 'inactive' },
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
  { id: 'NTF-001', title: 'New user invited to People Operations', category: 'Users', date: 'Today, 10:42 AM', read: false },
  { id: 'NTF-002', title: 'Company settings were updated', category: 'Settings', date: 'Today, 9:15 AM', read: false },
  { id: 'NTF-003', title: 'Weekly activity summary is ready', category: 'Reports', date: 'Yesterday', read: true },
];

const ACTIVITY_LOGS: ActivityRecord[] = [
  { id: 'LOG-1082', actor: 'Nstack Admin', action: 'Updated company settings', target: 'NSTACK SOFTECH', date: 'Today, 10:42 AM', status: 'success' },
  { id: 'LOG-1081', actor: 'Aarav Mehta', action: 'Invited a user', target: 'Priya Shah', date: 'Today, 9:15 AM', status: 'success' },
  { id: 'LOG-1080', actor: 'System', action: 'Generated weekly report', target: 'Operations', date: 'Yesterday', status: 'success' },
  { id: 'LOG-1079', actor: 'Rohan Desai', action: 'Requested access', target: 'Reports', date: 'Yesterday', status: 'pending' },
];

export function BusinessModulesShowcase({
  activeModule: controlledActiveModule,
  onActiveModuleChange,
  presentation = 'showcase',
  userName,
}: BusinessModulesShowcaseProps) {
  const [internalActiveModule, setInternalActiveModule] =
    useState<BusinessModuleId>('dashboard');
  const activeModule = controlledActiveModule ?? internalActiveModule;
  const setActiveModule = (module: BusinessModuleId) => {
    setInternalActiveModule(module);
    onActiveModuleChange?.(module);
  };
  const [users, setUsers] = useState(INITIAL_USERS);
  const [companies, setCompanies] = useState(INITIAL_COMPANIES);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [permissions, setPermissions] = useState(PERMISSIONS);
  const [permissionAssignments, setPermissionAssignments] = useState(INITIAL_PERMISSION_ASSIGNMENTS);
  const [selectedPermissionRoleId, setSelectedPermissionRoleId] = useState('ROLE-001');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [entityForm, setEntityForm] = useState<EntityFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [companySettings, setCompanySettings] = useState({
    name: 'NSTACK SOFTECH',
    logo: 'https://example.com/nstack-softech-logo.svg',
    address: 'Baner, Pune, Maharashtra, India',
    email: 'admin@nstacksoftech.com',
    phone: '+91 20 5555 0101',
  });
  const [profile, setProfile] = useState({
    name: 'Nstack Admin',
    email: 'admin@nstacksoftech.com',
    department: 'Operations',
    phone: '+91 20 5555 0101',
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

  const getEntityDefaults = (entity: EditableEntity): Record<string, string> => {
    switch (entity) {
      case 'user':
        return { role: 'Employee', department: 'Unassigned', status: 'pending' };
      case 'company':
        return { users: '0', status: 'active' };
      case 'department':
        return { company: companySettings.name, manager: 'Unassigned', members: '0' };
      case 'branch':
        return { company: companySettings.name, status: 'active' };
      case 'role':
        return { description: 'Configure permissions for this role.' };
      case 'permission':
        return { module: 'Users', access: 'Read' };
      case 'notification':
        return {};
    }
  };

  const openEntityForm = (
    entity: EditableEntity,
    record?: Record<string, unknown>,
  ) => {
    const defaults = getEntityDefaults(entity);
    const values = ENTITY_FORM_FIELDS[entity].reduce<Record<string, string>>(
      (current, { name }) => {
        current[name] = String(record?.[name] ?? defaults[name] ?? '');
        return current;
      },
      {},
    );
    setFormError(null);
    setEntityForm({
      entity,
      recordId: typeof record?.id === 'string' ? record.id : undefined,
      values,
    });
  };

  const closeEntityForm = () => {
    setEntityForm(null);
    setFormError(null);
  };

  const updateEntityFormField = (name: string, value: string) => {
    setEntityForm((current) =>
      current
        ? { ...current, values: { ...current.values, [name]: value } }
        : current,
    );
    setFormError(null);
  };

  const getNextRecordId = (prefix: string, records: { id: string }[]) => {
    const maxId = records.reduce((max, record) => {
      const suffix = Number(record.id.split('-').pop());
      return Number.isFinite(suffix) ? Math.max(max, suffix) : max;
    }, 0);
    return `${prefix}-${String(maxId + 1).padStart(3, '0')}`;
  };

  const saveEntityForm = () => {
    if (!entityForm) return;
    const { entity, recordId, values } = entityForm;
    const missingField = ENTITY_FORM_FIELDS[entity].find(
      (field) => field.required && !values[field.name]?.trim(),
    );
    if (missingField) {
      setFormError(`${missingField.label} is required.`);
      return;
    }

    const invalidNumberField = ENTITY_FORM_FIELDS[entity].find(
      (field) =>
        field.type === 'number' &&
        (!Number.isFinite(Number(values[field.name])) || Number(values[field.name]) < 0),
    );
    if (invalidNumberField) {
      setFormError(`${invalidNumberField.label} must be a non-negative number.`);
      return;
    }

    if (entity === 'user' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setFormError('Enter a valid email address.');
      return;
    }

    if (
      entity === 'user' &&
      users.some(
        (user) =>
          user.id !== recordId &&
          user.email.toLowerCase() === values.email.trim().toLowerCase(),
      )
    ) {
      setFormError('A user with this email address already exists.');
      return;
    }

    if (
      entity === 'company' &&
      companies.some(
        (company) =>
          company.id !== recordId &&
          company.name.toLowerCase() === values.name.trim().toLowerCase(),
      )
    ) {
      setFormError('A company with this name already exists.');
      return;
    }

    if (
      entity === 'permission' &&
      permissions.some(
        (permission) =>
          permission.id !== recordId &&
          permission.permission.toLowerCase() === values.permission.trim().toLowerCase(),
      )
    ) {
      setFormError('A permission with this key already exists.');
      return;
    }

    switch (entity) {
      case 'user':
        setUsers((current) => {
          const user: BusinessUser = {
            id: recordId ?? getNextRecordId('USR', current),
            name: values.name.trim(),
            email: values.email.trim(),
            role: values.role.trim(),
            department: values.department.trim(),
            status:
              values.status === 'active'
                ? 'active'
                : values.status === 'inactive'
                  ? 'inactive'
                  : 'pending',
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? user : item))
            : [...current, user];
        });
        break;
      case 'company': {
        const previousName = companies.find((item) => item.id === recordId)?.name;
        const nextName = values.name.trim();
        setCompanies((current) => {
          const company: CompanyRecord = {
            id: recordId ?? getNextRecordId('CMP', current),
            name: nextName,
            industry: values.industry.trim(),
            users: Number(values.users),
            status: values.status === 'inactive' ? 'inactive' : 'active',
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? company : item))
            : [...current, company];
        });
        if (previousName && previousName !== nextName) {
          if (recordId === 'CMP-001') {
            setCompanySettings((current) => ({ ...current, name: nextName }));
          }
          setDepartments((current) =>
            current.map((item) =>
              item.company === previousName ? { ...item, company: nextName } : item,
            ),
          );
          setBranches((current) =>
            current.map((item) =>
              item.company === previousName ? { ...item, company: nextName } : item,
            ),
          );
        }
        break;
      }
      case 'department':
        setDepartments((current) => {
          const department: DepartmentRecord = {
            id: recordId ?? getNextRecordId('DEP', current),
            name: values.name.trim(),
            company: values.company.trim(),
            manager: values.manager.trim(),
            members: Number(values.members),
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? department : item))
            : [...current, department];
        });
        break;
      case 'branch':
        setBranches((current) => {
          const branch: BranchRecord = {
            id: recordId ?? getNextRecordId('BR', current),
            name: values.name.trim(),
            company: values.company.trim(),
            location: values.location.trim(),
            status: values.status === 'inactive' ? 'inactive' : 'active',
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? branch : item))
            : [...current, branch];
        });
        break;
      case 'role':
        setRoles((current) => {
          const role: RoleRecord = {
            id: recordId ?? getNextRecordId('ROLE', current),
            name: values.name.trim(),
            description: values.description.trim(),
            users: recordId ? current.find((item) => item.id === recordId)?.users ?? 0 : 0,
            type: recordId
              ? current.find((item) => item.id === recordId)?.type ?? 'Custom'
              : 'Custom',
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? role : item))
            : [...current, role];
        });
        if (!recordId) {
          const roleId = getNextRecordId('ROLE', roles);
          setPermissionAssignments((current) => ({ ...current, [roleId]: [] }));
          setSelectedPermissionRoleId(roleId);
        }
        break;
      case 'permission': {
        const previousKey = permissions.find((item) => item.id === recordId)?.permission;
        const nextKey = values.permission.trim();
        setPermissions((current) => {
          const permission: PermissionRecord = {
            id: recordId ?? getNextRecordId('PER', current),
            permission: nextKey,
            module: values.module.trim(),
            access: values.access.trim(),
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? permission : item))
            : [...current, permission];
        });
        if (previousKey && previousKey !== nextKey) {
          setPermissionAssignments((current) => {
            const next = { ...current };
            for (const [roleId, assigned] of Object.entries(next)) {
              next[roleId] = assigned.map((permission) =>
                permission === previousKey ? nextKey : permission,
              );
            }
            return next;
          });
        }
        break;
      }
      case 'notification':
        setNotifications((current) => {
          const notification = recordId
            ? current.find((item) => item.id === recordId)
            : undefined;
          const updated: NotificationRecord = {
            id: recordId ?? getNextRecordId('NTF', current),
            title: values.title.trim(),
            category: values.category.trim(),
            date: notification?.date ?? 'Just now',
            read: notification?.read ?? false,
          };
          return recordId
            ? current.map((item) => (item.id === recordId ? updated : item))
            : [updated, ...current];
        });
        break;
    }

    const label = ENTITY_LABELS[entity];
    notify.success(`${label.charAt(0).toUpperCase()}${label.slice(1)} ${recordId ? 'updated' : 'created'}`);
    closeEntityForm();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const { entity, id, label } = deleteTarget;
    switch (entity) {
      case 'user':
        setUsers((current) => current.filter((item) => item.id !== id));
        break;
      case 'company': {
        const companyName = companies.find((item) => item.id === id)?.name;
        setCompanies((current) => current.filter((item) => item.id !== id));
        if (companyName) {
          setDepartments((current) =>
            current.filter((item) => item.company !== companyName),
          );
          setBranches((current) =>
            current.filter((item) => item.company !== companyName),
          );
        }
        break;
      }
      case 'department': {
        const departmentName = departments.find((item) => item.id === id)?.name;
        setDepartments((current) => current.filter((item) => item.id !== id));
        if (departmentName) {
          setUsers((current) =>
            current.map((user) =>
              user.department === departmentName
                ? { ...user, department: 'Unassigned' }
                : user,
            ),
          );
        }
        break;
      }
      case 'branch':
        setBranches((current) => current.filter((item) => item.id !== id));
        break;
      case 'role': {
        const roleName = roles.find((item) => item.id === id)?.name;
        setRoles((current) => current.filter((item) => item.id !== id));
        if (roleName) {
          setUsers((current) =>
            current.map((user) =>
              user.role === roleName ? { ...user, role: 'Employee' } : user,
            ),
          );
        }
        setPermissionAssignments((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
        if (selectedPermissionRoleId === id) {
          setSelectedPermissionRoleId(roles.find((role) => role.id !== id)?.id ?? '');
        }
        break;
      }
      case 'permission': {
        const removedPermission = permissions.find((item) => item.id === id)?.permission;
        setPermissions((current) => current.filter((item) => item.id !== id));
        if (removedPermission) {
          setPermissionAssignments((current) => {
            const next = { ...current };
            for (const [roleId, assigned] of Object.entries(next)) {
              next[roleId] = assigned.filter(
                (permission) => permission !== removedPermission,
              );
            }
            return next;
          });
        }
        break;
      }
      case 'notification':
        setNotifications((current) => current.filter((item) => item.id !== id));
        break;
    }

    notify.success(`${label} deleted`);
    setDeleteTarget(null);
  };

  const currentModule = BUSINESS_MODULES.find((module) => module.id === activeModule)!;
  const firstName = userName?.trim().split(/\s+/)[0] || 'there';
  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 18
        ? 'Good afternoon'
        : 'Good evening';
  const todayLabel = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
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
        <div className="flex items-center justify-end gap-1">
          <TableActions
            onEdit={() => openEntityForm('user', user)}
            onDelete={
              user.id === 'USR-ADMIN-01'
                ? undefined
                : () =>
                    setDeleteTarget({
                      entity: 'user',
                      id: user.id,
                      label: user.name,
                    })
            }
          />
          <Button
            size="sm"
            variant="outline"
            disabled={user.id === 'USR-ADMIN-01'}
            onClick={() =>
              setUsers((current) =>
                current.map((item) =>
                  item.id === user.id
                    ? { ...item, status: item.status === 'active' ? 'inactive' : 'active' }
                    : item,
                ),
              )
            }
          >
            {user.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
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
        <div className="flex items-center justify-end gap-1">
          <TableActions
            onEdit={() => openEntityForm('company', company)}
            onDelete={
              company.id === 'CMP-001'
                ? undefined
                : () =>
                    setDeleteTarget({
                      entity: 'company',
                      id: company.id,
                      label: company.name,
                    })
            }
          />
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
        </div>
      ),
    },
  ];

  const departmentColumns: DataTableColumn<DepartmentRecord>[] = [
    { id: 'name', header: 'Department', accessorKey: 'name', sortable: true },
    { id: 'company', header: 'Company', accessorKey: 'company' },
    { id: 'manager', header: 'Manager', accessorKey: 'manager' },
    { id: 'members', header: 'Members', accessorKey: 'members', sortable: true },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (department) => (
        <TableActions
          onEdit={() => openEntityForm('department', department)}
          onDelete={() =>
            setDeleteTarget({
              entity: 'department',
              id: department.id,
              label: department.name,
            })
          }
        />
      ),
    },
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
        <div className="flex items-center justify-end gap-1">
          <TableActions
            onEdit={() => openEntityForm('branch', branch)}
            onDelete={() =>
              setDeleteTarget({
                entity: 'branch',
                id: branch.id,
                label: branch.name,
              })
            }
          />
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
        </div>
      ),
    },
  ];

  const roleColumns: DataTableColumn<RoleRecord>[] = [
    { id: 'name', header: 'Role', accessorKey: 'name', sortable: true },
    { id: 'description', header: 'Description', accessorKey: 'description' },
    { id: 'users', header: 'Users', accessorKey: 'users' },
    { id: 'type', header: 'Type', accessorFn: (role) => <StatusBadge status={role.type === 'System' ? 'active' : 'pending'} label={role.type} size="sm" /> },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (role) => (
        <TableActions
          onEdit={() => openEntityForm('role', role)}
          onDelete={
            role.type === 'Custom'
              ? () =>
                  setDeleteTarget({
                    entity: 'role',
                    id: role.id,
                    label: role.name,
                  })
              : undefined
          }
        />
      ),
    },
  ];

  const permissionColumns: DataTableColumn<PermissionRecord>[] = [
    { id: 'permission', header: 'Permission Key', accessorKey: 'permission' },
    { id: 'module', header: 'Module', accessorKey: 'module', sortable: true },
    { id: 'access', header: 'Access Level', accessorKey: 'access' },
    {
      id: 'actions',
      header: 'Actions',
      accessorFn: (permission) => (
        <TableActions
          onEdit={() => openEntityForm('permission', permission)}
          onDelete={() =>
            setDeleteTarget({
              entity: 'permission',
              id: permission.id,
              label: permission.permission,
            })
          }
        />
      ),
    },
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
        <div className="flex items-center justify-end gap-1">
          <TableActions
            onEdit={() => openEntityForm('notification', notification)}
            onDelete={() =>
              setDeleteTarget({
                entity: 'notification',
                id: notification.id,
                label: notification.title,
              })
            }
          />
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
        </div>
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

  const addUser = () => openEntityForm('user');
  const addCompany = () => openEntityForm('company');
  const addDepartment = () => openEntityForm('department');
  const addBranch = () => openEntityForm('branch');
  const addRole = () => openEntityForm('role');
  const addPermission = () => openEntityForm('permission');
  const addNotification = () => openEntityForm('notification');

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
      {presentation === 'workspace' ? (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span>NSTACK SOFTECH</span>
                <span aria-hidden="true">/</span>
                <span>Operations</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {activeModule === 'dashboard'
                  ? `${greeting}, ${firstName}`
                  : currentModule.label}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {activeModule === 'dashboard'
                  ? 'Here’s your organization at a glance.'
                  : currentModule.description}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground sm:self-auto">
              <CalendarDays className="size-4" aria-hidden="true" />
              <span>{todayLabel}</span>
            </div>
          </div>

          {activeModule === 'dashboard' && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 px-6 py-7 text-white shadow-sm sm:px-8">
              <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-2 -top-10 size-44 rounded-full border border-white/10" />
              <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-xl">
                  <p className="text-xs font-semibold tracking-[0.16em] text-blue-200 uppercase">
                    NSTACK SOFTECH · MAIN WORKSPACE
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                    One clear view of your business.
                  </h2>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                    Keep teams, access, and day-to-day operations moving from one place.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-5 gap-2 bg-white text-slate-950 hover:bg-slate-100"
                    onClick={() => setActiveModule('users')}
                  >
                    Explore your team
                    <ArrowUpRight className="size-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-3 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm sm:self-center">
                  <span className="flex size-10 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                    <BriefcaseBusiness className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Workspace is ready</p>
                    <p className="mt-0.5 text-xs text-slate-300">Your teams are up to date</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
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
      )}

      {presentation === 'showcase' && (
        <AppTabs
          variant="pills"
          className="flex-wrap"
          value={activeModule}
          onChange={(value) => setActiveModule(value as BusinessModuleId)}
          tabs={BUSINESS_MODULES.map((module) => ({
            id: module.id,
            label: module.label,
            icon: module.icon,
          }))}
        />
      )}

      {presentation === 'showcase' && (
        <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/20 p-4">
          <currentModule.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-foreground">{currentModule.label}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{currentModule.description}</p>
          </div>
        </div>
      )}

      {activeModule === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Companies" value={companies.length} icon={Building2} description="Across your workspace" />
            <StatCard title="Active Users" value={users.filter((user) => user.status === 'active').length} icon={Users} description={`of ${users.length} total users`} />
            <StatCard title="Departments" value={departments.length} icon={Network} description="Organization units" />
            <StatCard title="Unread Notifications" value={unreadCount} icon={Bell} description="Needs your attention" />
          </div>
          {presentation === 'showcase' && (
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
          )}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {dashboardWidgets.workspaceOverview && (
              <WidgetCard
                title={presentation === 'workspace' ? 'Organization health' : 'Workspace Overview'}
                subtitle={presentation === 'workspace' ? 'A quick pulse on your teams and workspace' : 'At-a-glance view of your business modules'}
              >
                <div className="space-y-5">
                  <ProgressBar value={78} label="User onboarding" showValue variant="success" />
                  <ProgressBar value={64} label="Profile completion" showValue variant="default" />
                  <ProgressBar value={42} label="Storage usage" showValue variant="info" />
                </div>
              </WidgetCard>
            )}
            {dashboardWidgets.recentActivity && (
              <WidgetCard
                title={presentation === 'workspace' ? 'Latest activity' : 'Recent Activity'}
                subtitle="Latest important actions in your workspace"
              >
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
              {permissions.map((permission) => (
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
            action={
              <Button size="sm" onClick={addPermission}>
                <Plus className="size-3.5" />
                Add permission
              </Button>
            }
          >
            <DataTable data={permissions} columns={permissionColumns} getRowId={(permission) => permission.id} searchPlaceholder="Search permissions..." />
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
                const previousName = companies.find((company) => company.id === 'CMP-001')?.name;
                setCompanies((current) =>
                  current.map((company) =>
                    company.id === 'CMP-001'
                      ? { ...company, name: companySettings.name }
                      : company,
                  ),
                );
                if (previousName && previousName !== companySettings.name) {
                  setDepartments((current) =>
                      current.map((item) =>
                        item.company === previousName
                          ? { ...item, company: companySettings.name }
                          : item,
                      ),
                  );
                  setBranches((current) =>
                      current.map((item) =>
                        item.company === previousName
                          ? { ...item, company: companySettings.name }
                          : item,
                      ),
                  );
                }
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
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={addNotification}>
                <Plus className="size-3.5" />
                New notification
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={unreadCount === 0}
                onClick={() => setNotifications((current) => current.map((item) => ({ ...item, read: true })))}
              >
                Mark all read
              </Button>
            </div>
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

      <Modal
        open={entityForm !== null}
        onOpenChange={(open) => {
          if (!open) closeEntityForm();
        }}
        title={
          entityForm
            ? `${entityForm.recordId ? 'Edit' : 'Add'} ${ENTITY_LABELS[entityForm.entity]}`
            : undefined
        }
        description="Changes are kept in this demo session."
        size="lg"
      >
        {entityForm && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ENTITY_FORM_FIELDS[entityForm.entity].map((field) => {
                const value = entityForm.values[field.name] ?? '';
                const options =
                  field.options ??
                  (field.name === 'company' &&
                  (entityForm.entity === 'department' || entityForm.entity === 'branch')
                    ? companies.map((company) => ({
                        label: company.name,
                        value: company.name,
                      }))
                    : undefined);
                if (options) {
                  return (
                    <SelectDropdown
                      key={field.name}
                      label={field.label}
                      required={field.required}
                      value={value}
                      options={options}
                      onChange={(nextValue) =>
                        updateEntityFormField(field.name, nextValue)
                      }
                    />
                  );
                }

                if (field.multiline) {
                  return (
                    <TextareaField
                      key={field.name}
                      label={field.label}
                      required={field.required}
                      value={value}
                      onChange={(event) =>
                        updateEntityFormField(field.name, event.target.value)
                      }
                      wrapperClassName="sm:col-span-2"
                    />
                  );
                }

                return (
                  <TextInput
                    key={field.name}
                    label={field.label}
                    type={field.type ?? 'text'}
                    required={field.required}
                    min={field.type === 'number' ? 0 : undefined}
                    value={value}
                    onChange={(event) =>
                      updateEntityFormField(field.name, event.target.value)
                    }
                  />
                );
              })}
            </div>
            {formError && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {formError}
              </p>
            )}
            <FormActions
              onCancel={closeEntityForm}
              onSubmit={saveEntityForm}
              submitText={entityForm.recordId ? 'Save changes' : 'Create record'}
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.entity ?? 'record'}?`}
        description={
          deleteTarget?.entity === 'company'
            ? `This will remove '${deleteTarget.label}' and its departments and branches from the demo data. This action cannot be undone.`
            : `This will remove '${deleteTarget?.label ?? 'this record'}' from the demo data. This action cannot be undone.`
        }
        confirmText="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
