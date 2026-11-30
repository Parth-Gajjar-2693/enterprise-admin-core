import { useState } from 'react';
import {
  Users,
  Mail,
  Trash2,
  LayoutGrid,
  FileSpreadsheet,
  CheckCircle2,
  User,
  KeyRound,
  FileEdit,
  Command,
  SlidersHorizontal,
  ExternalLink,
  ShieldAlert,
  HelpCircle,
  Copy,
  Settings,
  Sparkles,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageShell } from '@/components/shared/PageShell';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { AppTabs } from '@/components/navigation/AppTabs';
import { AppTooltip } from '@/components/shared/AppTooltip';
import {
  DataTable,
  StatusBadge,
  Avatar,
  TableActions,
  WidgetCard,
} from '@/components/data-display';
import type { DataTableColumn } from '@/components/data-display';
import {
  TextInput,
  TextareaField,
  SelectDropdown,
  MultiSelect,
  SearchableSelect,
  CheckboxField,
  CheckboxGroup,
  RadioGroup,
  SwitchField,
  DatePicker,
  DateRangePicker,
  TimePicker,
  FileUpload,
  RichTextEditor,
  FormActions,
  type UploadedFile,
} from '@/components/forms';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { FilterField } from '@/components/data-display/AdvancedFilters';

// Overlay & Interaction Components
import {
  Modal,
  ConfirmDialog,
  Drawer,
  AppDropdownMenu,
  AppPopover,
  CommandMenu,
} from '@/components/overlay';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'pending' | 'inactive' | 'suspended';
  presence: 'online' | 'offline' | 'busy' | 'away';
  joinedDate: string;
  avatarUrl?: string;
}

const MOCK_USERS: UserRecord[] = [
  {
    id: 'USR-001',
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdyne.com',
    role: 'Platform Architect',
    department: 'Engineering',
    status: 'active',
    presence: 'online',
    joinedDate: '2025-01-15',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 'USR-002',
    name: 'Alex Murphy',
    email: 'alex.murphy@omnicorp.com',
    role: 'Security Lead',
    department: 'DevSecOps',
    status: 'active',
    presence: 'busy',
    joinedDate: '2025-02-01',
  },
  {
    id: 'USR-003',
    name: 'Ellen Ripley',
    email: 'ripley@weyland-yutani.com',
    role: 'Operations Director',
    department: 'Operations',
    status: 'active',
    presence: 'away',
    joinedDate: '2025-02-14',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 'USR-004',
    name: 'Rick Deckard',
    email: 'deckard@tyrell.corp',
    role: 'Compliance Officer',
    department: 'Legal',
    status: 'pending',
    presence: 'offline',
    joinedDate: '2025-03-01',
  },
];

const FILTER_FIELDS: FilterField[] = [
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    placeholder: 'All Statuses',
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Pending', value: 'pending' },
      { label: 'Inactive', value: 'inactive' },
    ],
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overlay-interaction');
  const [tableData, setTableData] = useState<UserRecord[]>(MOCK_USERS);
  const [isLoading] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Overlay Demo States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State Demo
  const [formData, setFormData] = useState({
    fullName: 'David Bowman',
    email: 'bowman@discovery-one.org',
    password: 'SuperSecretPassword123',
    bio: 'Mission Commander with 12+ years of enterprise operations experience.',
    department: 'Engineering',
    skills: ['react', 'typescript'],
    leadManager: 'USR-001',
    notifications: true,
    roles: ['editor', 'approver'],
    accessTier: 'standard',
    startDate: '2026-04-01',
    auditRange: { startDate: '2026-01-01', endDate: '2026-03-31' },
    shiftTime: '09:00',
    richBio: '<p>David oversees <strong>mission-critical cloud infrastructure</strong> and cross-team integrations.</p><ul><li>Architecture design</li><li>Security auditing</li></ul>',
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    { id: '1', name: 'security_clearance_cert.pdf', size: 1024 * 340, type: 'application/pdf' },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFormSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showNotification('Form submitted successfully!');
    }, 1000);
  };

  const handleFormReset = () => {
    setFormData({
      fullName: '',
      email: '',
      password: '',
      bio: '',
      department: '',
      skills: [],
      leadManager: '',
      notifications: false,
      roles: [],
      accessTier: 'basic',
      startDate: '',
      auditRange: { startDate: '', endDate: '' },
      shiftTime: '',
      richBio: '',
    });
    setUploadedFiles([]);
    showNotification('Form fields cleared.');
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsDeleting(false);
    setIsConfirmOpen(false);
    showNotification('Selected record deleted permanently.');
  };

  const columns: DataTableColumn<UserRecord>[] = [
    {
      id: 'user',
      header: 'Member / Identity',
      sortable: true,
      canHide: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar src={row.avatarUrl} name={row.name} presence={row.presence} size="sm" />
          <div className="flex flex-col">
            <span className="font-medium text-foreground">{row.name}</span>
            <span className="text-[11px] text-muted-foreground">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Role',
      accessorKey: 'role',
      sortable: true,
    },
    {
      id: 'department',
      header: 'Department',
      accessorKey: 'department',
      sortable: true,
      cell: ({ row }) => <Badge variant="outline">{row.department}</Badge>,
    },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: ({ row }) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      id: 'actions',
      header: 'Actions',
      canHide: false,
      headerClassName: 'text-right',
      className: 'text-right',
      cell: ({ row }) => (
        <div className="flex justify-end">
          <TableActions
            onView={() => showNotification(`Viewing: ${row.name}`)}
            onEdit={() => showNotification(`Editing: ${row.name}`)}
            onDelete={() => {
              setTableData((prev) => prev.filter((u) => u.id !== row.id));
              showNotification(`Removed: ${row.name}`);
            }}
          />
        </div>
      ),
    },
  ];

  const commandGroups = [
    {
      group: 'Quick Navigation',
      items: [
        {
          id: 'nav-dashboard',
          label: 'Dashboard & Metrics',
          description: 'System health, revenue & KPI widgets',
          icon: LayoutGrid,
          shortcut: 'G D',
          onSelect: () => {
            setActiveTab('overlay-interaction');
            showNotification('Navigated to Dashboard');
          },
        },
        {
          id: 'nav-users',
          label: 'User Directory',
          description: 'Manage users, access permissions and roles',
          icon: Users,
          shortcut: 'G U',
          onSelect: () => {
            setActiveTab('data-table');
            showNotification('Navigated to User Directory');
          },
        },
        {
          id: 'nav-forms',
          label: 'Form Components Suite',
          description: 'Inputs, selects, date pickers, rich editor',
          icon: FileEdit,
          shortcut: 'G F',
          onSelect: () => {
            setActiveTab('form-components');
            showNotification('Navigated to Form Components');
          },
        },
      ],
    },
    {
      group: 'System Actions',
      items: [
        {
          id: 'action-modal',
          label: 'Launch Create User Modal',
          icon: User,
          badge: 'Modal',
          onSelect: () => setIsModalOpen(true),
        },
        {
          id: 'action-drawer',
          label: 'Open Details Inspector Drawer',
          icon: SlidersHorizontal,
          badge: 'Drawer',
          onSelect: () => setIsDrawerOpen(true),
        },
        {
          id: 'action-confirm',
          label: 'Trigger Destructive Confirmation',
          icon: ShieldAlert,
          badge: 'Dialog',
          onSelect: () => setIsConfirmOpen(true),
        },
      ],
    },
  ];

  return (
    <AdminLayout activeNavId="settings">
      <PageShell maxWidth="xl">
        {/* Navigation Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Common UI', href: '#' },
            { label: 'Reusable Components', href: '#' },
            { label: 'Overlay & Interaction' },
          ]}
        />

        {/* Standard Page Header */}
        <PageHeader
          title="Common UI: Overlay & Interaction"
          description="Modal dialogs, destructive confirmation alerts, side-panel drawers, context dropdown menus, popovers, and quick command palettes."
          badge={
            <Badge variant="outline" className="border-primary/40 text-primary font-medium">
              7 Overlay Primitives
            </Badge>
          }
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCommandOpen(true)}
                className="gap-1.5"
              >
                <Command className="size-3.5" />
                <span>Command Menu</span>
                <kbd className="hidden sm:inline rounded bg-muted px-1 font-mono text-[10px]">
                  Ctrl+K
                </kbd>
              </Button>
            </div>
          }
        />

        {/* Global Toast Notification */}
        {notification && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs text-primary font-medium shadow-xs animate-in fade-in-0 slide-in-from-top-1">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Section Tabs */}
        <AppTabs
          tabs={[
            { id: 'overlay-interaction', label: 'Overlay & Interaction Suite', icon: Sparkles, badge: 7 },
            { id: 'form-components', label: 'Form Components', icon: FileEdit, badge: 14 },
            { id: 'data-table', label: 'Data Display & Listing', icon: FileSpreadsheet, badge: tableData.length },
            { id: 'badges-avatars', label: 'Badges & Avatars', icon: Users },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* ====================================================================
            TAB 1: OVERLAY & INTERACTION COMPONENTS
            ==================================================================== */}
        {activeTab === 'overlay-interaction' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* 1. Modal Card */}
              <WidgetCard
                title="Modal Dialog"
                subtitle="Popup window with configurable sizes, headers, and footers"
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Modals focus user attention on a single task while temporarily disabling the main window.
                    Supports sizes <code>sm</code>, <code>md</code>, <code>lg</code>, <code>xl</code>, and <code>full</code>.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button onClick={() => setIsModalOpen(true)} className="gap-1.5">
                      <ExternalLink className="size-3.5" />
                      <span>Open Form Modal</span>
                    </Button>
                  </div>
                </div>
              </WidgetCard>

              {/* 2. Confirmation Dialog Card */}
              <WidgetCard
                title="Confirmation Dialog"
                subtitle="Alert dialog preventing accidental data loss or destructive actions"
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Mandatory two-step verification for sensitive operations like permanent record deletion,
                    permission revocations, and configuration resets.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button
                      variant="destructive"
                      onClick={() => setIsConfirmOpen(true)}
                      className="gap-1.5"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete Record Flow</span>
                    </Button>
                  </div>
                </div>
              </WidgetCard>

              {/* 3. Drawer Card */}
              <WidgetCard
                title="Drawer Side Panel"
                subtitle="Slide-out panel for record editing, audit histories, or details inspection"
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Maintains context while reviewing extensive details or editing forms.
                    Supports <code>right</code>, <code>left</code>, <code>top</code>, and <code>bottom</code> anchoring.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsDrawerOpen(true)}
                      className="gap-1.5"
                    >
                      <SlidersHorizontal className="size-3.5" />
                      <span>Open Right Drawer</span>
                    </Button>
                  </div>
                </div>
              </WidgetCard>

              {/* 4. Dropdown Menu, Popover & Tooltip Card */}
              <WidgetCard
                title="Dropdowns, Popovers & Tooltips"
                subtitle="Floating contextual overlays with keyboard support"
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Structured menus with icons, keyboard shortcuts, destructive variants, and floating popover cards.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {/* AppDropdownMenu */}
                    <AppDropdownMenu
                      trigger={
                        <Button variant="outline" size="sm">
                          <span>Action Menu</span>
                        </Button>
                      }
                      groups={[
                        {
                          label: 'Operations',
                          items: [
                            {
                              id: 'copy',
                              label: 'Duplicate Profile',
                              icon: Copy,
                              shortcut: '⌘C',
                              onClick: () => showNotification('Record duplicated'),
                            },
                            {
                              id: 'email',
                              label: 'Send Email Notice',
                              icon: Mail,
                              badge: 'New',
                              onClick: () => showNotification('Email dispatched'),
                            },
                          ],
                        },
                        {
                          label: 'Danger Zone',
                          items: [
                            {
                              id: 'del',
                              label: 'Delete Record',
                              icon: Trash2,
                              variant: 'destructive',
                              onClick: () => setIsConfirmOpen(true),
                            },
                          ],
                        },
                      ]}
                    />

                    {/* AppPopover */}
                    <AppPopover
                      title="Quick Settings"
                      description="Adjust notification and audit preferences"
                      trigger={
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <Settings className="size-3.5" />
                          <span>Popover</span>
                        </Button>
                      }
                    >
                      <div className="space-y-2.5 py-1">
                        <div className="flex items-center justify-between">
                          <span>Desktop Notifications</span>
                          <span className="font-semibold text-primary">On</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Audit Trail Logging</span>
                          <span className="font-semibold text-success">Enabled</span>
                        </div>
                      </div>
                    </AppPopover>

                    {/* Tooltip */}
                    <AppTooltip content="Contextual helper tooltip" side="top">
                      <Button variant="ghost" size="icon-sm" aria-label="Help">
                        <HelpCircle className="size-4 text-muted-foreground" />
                      </Button>
                    </AppTooltip>
                  </div>
                </div>
              </WidgetCard>
            </div>

            {/* Command Palette Card */}
            <WidgetCard
              title="Command Menu Palette"
              subtitle="Quick search and keyboard-first navigation for enterprise applications"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Global Shortcut Listener Active</p>
                  <p className="text-xs text-muted-foreground">
                    Press <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">Ctrl+K</kbd> or{' '}
                    <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">Cmd+K</kbd> anywhere in the application to summon the command palette.
                  </p>
                </div>

                <Button onClick={() => setIsCommandOpen(true)} className="gap-1.5 shrink-0">
                  <Command className="size-4" />
                  <span>Open Command Palette</span>
                </Button>
              </div>
            </WidgetCard>
          </div>
        )}

        {/* Modal Instance */}
        <Modal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          title="Create New Enterprise User"
          description="Provision a new member profile and assign access credentials."
          size="lg"
          footer={
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setIsModalOpen(false);
                  showNotification('User profile created successfully');
                }}
              >
                Confirm Creation
              </Button>
            </div>
          }
        >
          <div className="space-y-4 py-2">
            <TextInput label="Full Name" placeholder="e.g. Ellen Ripley" required />
            <TextInput label="Corporate Email" type="email" placeholder="ripley@weyland.com" required />
            <SelectDropdown
              label="Assigned Department"
              options={[
                { label: 'Engineering', value: 'eng' },
                { label: 'Operations', value: 'ops' },
                { label: 'Compliance', value: 'comp' },
              ]}
            />
          </div>
        </Modal>

        {/* Confirmation Dialog Instance */}
        <ConfirmDialog
          open={isConfirmOpen}
          onOpenChange={setIsConfirmOpen}
          variant="destructive"
          title="Delete Record Permanently?"
          description="This action cannot be undone. All active sessions, linked files, and directory entries will be purged from the cluster immediately."
          confirmText="Yes, Delete Permanently"
          cancelText="No, Keep Record"
          isConfirming={isDeleting}
          onConfirm={handleDeleteConfirm}
        />

        {/* Drawer Instance */}
        <Drawer
          open={isDrawerOpen}
          onOpenChange={setIsDrawerOpen}
          title="Record Audit & Properties"
          description="Detailed metadata inspector for USR-001"
          size="md"
          footer={
            <div className="flex justify-between w-full">
              <Button variant="ghost" size="sm" onClick={() => setIsDrawerOpen(false)}>
                Close
              </Button>
              <Button size="sm" onClick={() => setIsDrawerOpen(false)}>
                Save Changes
              </Button>
            </div>
          }
        >
          <div className="space-y-4 py-2">
            <div className="rounded-lg border border-border p-3 bg-muted/20 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Record ID:</span>
                <span className="font-mono font-medium">USR-001</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span>2025-01-15 08:30:00 UTC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Login:</span>
                <span>Just now (127.0.0.1)</span>
              </div>
            </div>

            <TextInput
              label="Assigned Security Tier"
              defaultValue="Enterprise Admin Root"
            />
            <TextareaField
              label="Audit Justification"
              rows={3}
              placeholder="Record reason for modification..."
            />
          </div>
        </Drawer>

        {/* Command Menu Instance */}
        <CommandMenu
          open={isCommandOpen}
          onOpenChange={setIsCommandOpen}
          groups={commandGroups}
        />

        {/* ====================================================================
            TAB 2: FORM COMPONENTS SUITE
            ==================================================================== */}
        {activeTab === 'form-components' && (
          <div className="space-y-6">
            <WidgetCard
              title="Enterprise Onboarding & Profile Form"
              subtitle="Production-ready form architecture demonstrating all 14 form components in a cohesive workflow."
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleFormSubmit();
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <TextInput
                    label="Full Legal Name"
                    required
                    prefixIcon={User}
                    clearable
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    onClear={() => setFormData({ ...formData, fullName: '' })}
                    placeholder="e.g. David Bowman"
                    tooltip="Full legal name as it appears on official identity documents"
                  />

                  <TextInput
                    label="Corporate Email Address"
                    type="email"
                    required
                    prefixIcon={Mail}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@enterprise.org"
                  />

                  <TextInput
                    label="System Password"
                    type="password"
                    required
                    prefixIcon={KeyRound}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter security key"
                  />
                </div>

                <TextareaField
                  label="Executive Summary & Bio"
                  rows={3}
                  maxLength={300}
                  showCount
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Provide a brief overview of role responsibilities and background..."
                  description="Keep under 300 characters for directory cards."
                />

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <SelectDropdown
                    label="Department"
                    required
                    value={formData.department}
                    onChange={(val) => setFormData({ ...formData, department: val })}
                    options={[
                      { label: 'Engineering', value: 'Engineering' },
                      { label: 'DevSecOps', value: 'DevSecOps' },
                      { label: 'Operations', value: 'Operations' },
                      { label: 'Product & Design', value: 'Product' },
                    ]}
                  />

                  <MultiSelect
                    label="Technical Competencies"
                    placeholder="Select skill tags..."
                    values={formData.skills}
                    onChange={(skills) => setFormData({ ...formData, skills })}
                    options={[
                      { label: 'React / Next.js', value: 'react' },
                      { label: 'TypeScript', value: 'typescript' },
                      { label: 'Tailwind CSS', value: 'tailwind' },
                      { label: 'Node.js / Express', value: 'nodejs' },
                      { label: 'PostgreSQL / SQL', value: 'postgres' },
                      { label: 'Docker / Kubernetes', value: 'docker' },
                    ]}
                    tooltip="Select all domains this team member is certified in"
                  />

                  <SearchableSelect
                    label="Reporting Lead / Manager"
                    placeholder="Search 1,000+ members..."
                    value={formData.leadManager}
                    onChange={(val) => setFormData({ ...formData, leadManager: val })}
                    options={[
                      { label: 'Sarah Connor (Architect)', value: 'USR-001' },
                      { label: 'Alex Murphy (Security Lead)', value: 'USR-002' },
                      { label: 'Ellen Ripley (Operations Director)', value: 'USR-003' },
                      { label: 'Rick Deckard (Compliance Officer)', value: 'USR-004' },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <DatePicker
                    label="Effective Start Date"
                    required
                    value={formData.startDate}
                    onChange={(date) => setFormData({ ...formData, startDate: date })}
                  />

                  <TimePicker
                    label="Shift Core Hours Start"
                    value={formData.shiftTime}
                    onChange={(time) => setFormData({ ...formData, shiftTime: time })}
                  />

                  <DateRangePicker
                    label="Compliance Audit Range"
                    value={formData.auditRange}
                    onChange={(range) => setFormData({ ...formData, auditRange: range })}
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3 rounded-xl border border-border/70 p-4 bg-muted/20">
                  <SwitchField
                    label="Automated Security Alerts"
                    description="Receive email digest upon critical credential rotation"
                    checked={formData.notifications}
                    onCheckedChange={(checked) => setFormData({ ...formData, notifications: checked })}
                  />

                  <CheckboxGroup
                    label="Authorized System Permissions"
                    description="Select operational tiers"
                    values={formData.roles}
                    onChange={(roles) => setFormData({ ...formData, roles })}
                    options={[
                      { label: 'Content Editor', value: 'editor' },
                      { label: 'Release Approver', value: 'approver' },
                      { label: 'Billing Admin', value: 'billing' },
                    ]}
                  />

                  <RadioGroup
                    label="Security Access Clearance"
                    description="Enforces MFA & VPN policies"
                    value={formData.accessTier}
                    onChange={(accessTier) => setFormData({ ...formData, accessTier })}
                    options={[
                      { label: 'Standard Tier (SSO + MFA)', value: 'standard' },
                      { label: 'Elevated Root (Hardware Key)', value: 'elevated' },
                    ]}
                  />
                </div>

                <RichTextEditor
                  label="Formatted Job Description & Scope"
                  value={formData.richBio}
                  onChange={(richBio) => setFormData({ ...formData, richBio })}
                  tooltip="Supports bold, italic, headings, hyperlinks, lists, and HTML code inspection"
                />

                <FileUpload
                  label="Verification Documentation & Credentials"
                  multiple
                  maxSizeMb={5}
                  accept=".pdf,.png,.jpg,.docx"
                  files={uploadedFiles}
                  onFilesChange={setUploadedFiles}
                  description="Upload scanned certifications or signed agreements (PDF, PNG up to 5MB)."
                />

                <CheckboxField
                  id="agree-compliance"
                  label="I certify all submitted information and uploaded credentials are valid"
                  description="Required under enterprise access policies before provisioning system access"
                  checked={true}
                />

                <FormActions
                  isSubmitting={isSubmitting}
                  submitText="Save Team Member"
                  cancelText="Discard Draft"
                  resetText="Clear Form"
                  onCancel={() => showNotification('Draft discarded.')}
                  onReset={handleFormReset}
                  align="between"
                />
              </form>
            </WidgetCard>
          </div>
        )}

        {/* ====================================================================
            TAB 3: DATA TABLE FROM PREVIOUS STEP
            ==================================================================== */}
        {activeTab === 'data-table' && (
          <div className="space-y-6">
            <DataTable
              data={tableData}
              columns={columns}
              isLoading={isLoading}
              enableRowSelection
              onSelectionChange={(_rows, ids) => setSelectedUserIds(ids)}
              searchPlaceholder="Search by name, role, email..."
              filters={FILTER_FIELDS}
              bulkActions={[
                {
                  id: 'email',
                  label: 'Send Email',
                  icon: Mail,
                  onClick: () => showNotification(`Emailing ${selectedUserIds.length} users`),
                },
                {
                  id: 'delete',
                  label: 'Delete Selected',
                  icon: Trash2,
                  variant: 'destructive',
                  onClick: () => {
                    setTableData((prev) => prev.filter((u) => !selectedUserIds.includes(u.id)));
                    setSelectedUserIds([]);
                    showNotification('Deleted selected records');
                  },
                },
              ]}
            />
          </div>
        )}

        {/* ====================================================================
            TAB 4: BADGES & AVATARS
            ==================================================================== */}
        {activeTab === 'badges-avatars' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <WidgetCard title="Status Badges" subtitle="Accessible semantic status indicators">
              <div className="flex flex-wrap gap-2">
                <StatusBadge status="active" />
                <StatusBadge status="approved" />
                <StatusBadge status="pending" />
                <StatusBadge status="inactive" />
                <StatusBadge status="suspended" />
              </div>
            </WidgetCard>

            <WidgetCard title="Avatars" subtitle="Profile images with initials and presence">
              <div className="flex items-center gap-4">
                <Avatar name="Sarah Connor" presence="online" size="lg" />
                <Avatar name="Alex Murphy" presence="busy" size="md" />
                <Avatar name="Ellen Ripley" presence="away" size="sm" />
                <Avatar name="Rick Deckard" presence="offline" size="xs" />
              </div>
            </WidgetCard>
          </div>
        )}
      </PageShell>
    </AdminLayout>
  );
}
