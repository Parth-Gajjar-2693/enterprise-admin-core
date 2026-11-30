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
  const [activeTab, setActiveTab] = useState('form-components');
  const [tableData, setTableData] = useState<UserRecord[]>(MOCK_USERS);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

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
      showNotification('Form submitted successfully! Check console for state payload.');
      console.log('Submitted FormData:', formData, 'Files:', uploadedFiles);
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
    showNotification('Form fields cleared to default states.');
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

  return (
    <AdminLayout activeNavId="settings">
      <PageShell maxWidth="xl">
        {/* Navigation Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Common UI', href: '#' },
            { label: 'Reusable Components', href: '#' },
            { label: 'Form Components' },
          ]}
        />

        {/* Standard Page Header */}
        <PageHeader
          title="Common UI: Form Components"
          description="Enterprise form input architecture with labels, validation states, date/time pickers, multi-select, rich text, and file uploads."
          badge={
            <Badge variant="outline" className="border-primary/40 text-primary font-medium">
              14 Form Components
            </Badge>
          }
          actions={
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => setActiveTab('form-components')} className="gap-1.5">
                <FileEdit className="size-3.5" />
                <span>Form Demo</span>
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
            { id: 'form-components', label: 'Form Components Suite', icon: FileEdit, badge: 14 },
            { id: 'data-table', label: 'Data Display & Listing', icon: FileSpreadsheet, badge: tableData.length },
            { id: 'badges-avatars', label: 'Badges & Avatars', icon: Users },
            { id: 'breadcrumbs-tooltips', label: 'Breadcrumbs & Tooltips', icon: LayoutGrid },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* ====================================================================
            TAB 1: COMPLETE FORM COMPONENTS SUITE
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
                {/* 1. Text Inputs Row */}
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

                {/* 2. Textarea with Character Counter */}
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

                {/* 3. Dropdowns: Select, MultiSelect & SearchableSelect */}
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

                {/* 4. Date & Time Selection */}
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

                {/* 5. Toggles, Checkbox Groups & Radios */}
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

                {/* 6. Rich Text Editor */}
                <RichTextEditor
                  label="Formatted Job Description & Scope"
                  value={formData.richBio}
                  onChange={(richBio) => setFormData({ ...formData, richBio })}
                  tooltip="Supports bold, italic, headings, hyperlinks, lists, and HTML code inspection"
                />

                {/* 7. File Upload Dropzone */}
                <FileUpload
                  label="Verification Documentation & Credentials"
                  multiple
                  maxSizeMb={5}
                  accept=".pdf,.png,.jpg,.docx"
                  files={uploadedFiles}
                  onFilesChange={setUploadedFiles}
                  description="Upload scanned certifications or signed agreements (PDF, PNG up to 5MB)."
                />

                {/* Single Checkbox Agreement */}
                <CheckboxField
                  id="agree-compliance"
                  label="I certify all submitted information and uploaded credentials are valid"
                  description="Required under enterprise access policies before provisioning system access"
                  checked={true}
                />

                {/* 8. Standard Form Actions Bar */}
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
            TAB 2: DATA TABLE FROM PREVIOUS STEP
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
            TAB 3: BADGES & AVATARS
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

        {/* ====================================================================
            TAB 4: BREADCRUMBS & TOOLTIPS
            ==================================================================== */}
        {activeTab === 'breadcrumbs-tooltips' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <WidgetCard title="Breadcrumbs" subtitle="Hierarchy navigation">
              <Breadcrumbs
                items={[
                  { label: 'Admin', href: '#' },
                  { label: 'HRMS', href: '#' },
                  { label: 'Employee Form' },
                ]}
              />
            </WidgetCard>

            <WidgetCard title="Tooltips" subtitle="Declarative hover tooltips">
              <div className="flex gap-2">
                <AppTooltip content="Save form changes">
                  <Button variant="outline" size="sm">Save</Button>
                </AppTooltip>
                <AppTooltip content="Reset all fields">
                  <Button variant="outline" size="sm">Reset</Button>
                </AppTooltip>
              </div>
            </WidgetCard>
          </div>
        )}
      </PageShell>
    </AdminLayout>
  );
}
