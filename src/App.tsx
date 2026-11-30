import { useState } from 'react';
import {
  Users,
  ShieldCheck,
  Building2,
  Download,
  Plus,
  RefreshCw,
  Mail,
  Trash2,
  Lock,
  LayoutGrid,
  FileSpreadsheet,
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
  StatCard,
  WidgetCard,
} from '@/components/data-display';
import type { DataTableColumn } from '@/components/data-display';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { FilterField } from '@/components/data-display/AdvancedFilters';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'approved' | 'pending' | 'inactive' | 'suspended';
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
  {
    id: 'USR-005',
    name: 'Dana Scully',
    email: 'scully@fbi-gov.org',
    role: 'Data Scientist',
    department: 'Analytics',
    status: 'approved',
    presence: 'online',
    joinedDate: '2025-03-10',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 'USR-006',
    name: 'Fox Mulder',
    email: 'mulder@fbi-gov.org',
    role: 'Field Analyst',
    department: 'Analytics',
    status: 'suspended',
    presence: 'offline',
    joinedDate: '2025-03-12',
  },
  {
    id: 'USR-007',
    name: 'Miles Dyson',
    email: 'dyson@cyberdyne.com',
    role: 'Systems Engineer',
    department: 'Engineering',
    status: 'active',
    presence: 'online',
    joinedDate: '2025-03-20',
  },
  {
    id: 'USR-008',
    name: 'Clarice Starling',
    email: 'clarice@academy.gov',
    role: 'Risk Specialist',
    department: 'Legal',
    status: 'inactive',
    presence: 'offline',
    joinedDate: '2025-04-05',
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
      { label: 'Suspended', value: 'suspended' },
    ],
  },
  {
    id: 'department',
    label: 'Department',
    type: 'select',
    placeholder: 'All Departments',
    options: [
      { label: 'Engineering', value: 'Engineering' },
      { label: 'DevSecOps', value: 'DevSecOps' },
      { label: 'Operations', value: 'Operations' },
      { label: 'Analytics', value: 'Analytics' },
      { label: 'Legal', value: 'Legal' },
    ],
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('data-table');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [tableData, setTableData] = useState<UserRecord[]>(MOCK_USERS);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Filter data according to advanced filters
  const filteredUsers = tableData.filter((user) => {
    if (filterValues.status && user.status !== filterValues.status) return false;
    if (filterValues.department && user.department !== filterValues.department) return false;
    return true;
  });

  const columns: DataTableColumn<UserRecord>[] = [
    {
      id: 'user',
      header: 'Member / Identity',
      sortable: true,
      canHide: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={row.avatarUrl}
            name={row.name}
            presence={row.presence}
            size="sm"
          />
          <div className="flex flex-col">
            <span className="font-medium text-foreground">{row.name}</span>
            <span className="text-[11px] text-muted-foreground">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Assigned Role',
      accessorKey: 'role',
      sortable: true,
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.role}</span>
      ),
    },
    {
      id: 'department',
      header: 'Department',
      accessorKey: 'department',
      sortable: true,
      cell: ({ row }) => (
        <Badge variant="outline" className="border-border/80 font-normal">
          {row.department}
        </Badge>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: ({ row }) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      id: 'joinedDate',
      header: 'Member Since',
      accessorKey: 'joinedDate',
      sortable: true,
      cell: ({ row }) => (
        <span className="text-muted-foreground font-mono text-[11px]">
          {row.joinedDate}
        </span>
      ),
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
            onView={() => showNotification(`Viewing profile: ${row.name}`)}
            onEdit={() => showNotification(`Editing user: ${row.name}`)}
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
    <AdminLayout activeNavId="users">
      <PageShell maxWidth="xl">
        {/* Navigation Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Administration', href: '#' },
            { label: 'Directory', href: '#' },
            { label: 'Data Display & Listing', href: '#' },
          ]}
        />

        {/* Standard Page Header */}
        <PageHeader
          title="Data Display & Listing Components"
          description="Modular data table, debounced search, advanced filters, pagination, avatars, status badges, and row-level actions."
          badge={
            <Badge variant="outline" className="border-primary/40 text-primary font-medium">
              Common UI
            </Badge>
          }
          actions={
            <div className="flex items-center gap-2">
              <AppTooltip content="Toggle asynchronous fetching simulation">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsLoading(true);
                    setTimeout(() => setIsLoading(false), 800);
                  }}
                  className="gap-1.5"
                >
                  <RefreshCw className={`size-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Simulate Fetch</span>
                </Button>
              </AppTooltip>

              <Button size="sm" className="gap-1.5" onClick={() => showNotification('Opening user creation modal')}>
                <Plus className="size-3.5" />
                <span>New Record</span>
              </Button>
            </div>
          }
        />

        {/* Global Toast Notification */}
        {notification && (
          <div className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs text-primary font-medium shadow-xs animate-in fade-in-0 slide-in-from-top-1">
            {notification}
          </div>
        )}

        {/* Tabs for Component Section Navigation */}
        <AppTabs
          tabs={[
            { id: 'data-table', label: 'DataTable & Actions', icon: FileSpreadsheet, badge: filteredUsers.length },
            { id: 'badges-avatars', label: 'Status Badges & Avatars', icon: Users },
            { id: 'breadcrumbs-tooltips', label: 'Breadcrumbs & Tooltips', icon: LayoutGrid },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* ====================================================================
            TAB 1: COMPLETE ENTERPRISE DATA TABLE
            ==================================================================== */}
        {activeTab === 'data-table' && (
          <div className="space-y-6">
            {/* Quick KPI Overview */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Directory Records"
                value={tableData.length}
                change={{ value: '+4 added', trend: 'up', label: 'this month' }}
                icon={Users}
              />
              <StatCard
                title="Active Accounts"
                value={tableData.filter((u) => u.status === 'active').length}
                change={{ value: '87.5%', trend: 'up', label: 'health ratio' }}
                icon={ShieldCheck}
              />
              <StatCard
                title="Pending Verification"
                value={tableData.filter((u) => u.status === 'pending').length}
                change={{ value: 'Awaiting', trend: 'neutral', label: 'approval queue' }}
                icon={Lock}
              />
              <StatCard
                title="Engineering Ratio"
                value="37.5%"
                change={{ value: 'Stable', trend: 'neutral', label: 'dept density' }}
                icon={Building2}
              />
            </div>

            {/* Enterprise DataTable Component */}
            <DataTable
              data={filteredUsers}
              columns={columns}
              isLoading={isLoading}
              enableRowSelection
              onSelectionChange={(_rows, ids) => setSelectedUserIds(ids)}
              searchPlaceholder="Search by name, role, email..."
              filters={FILTER_FIELDS}
              filterValues={filterValues}
              onFilterChange={(field, val) => setFilterValues((prev) => ({ ...prev, [field]: val }))}
              onFilterReset={() => setFilterValues({})}
              bulkActions={[
                {
                  id: 'email',
                  label: 'Send Email',
                  icon: Mail,
                  onClick: () => showNotification(`Sending email to ${selectedUserIds.length} users`),
                },
                {
                  id: 'export',
                  label: 'Export Records',
                  icon: Download,
                  onClick: () => showNotification(`Exporting ${selectedUserIds.length} records`),
                },
                {
                  id: 'delete',
                  label: 'Delete Selected',
                  icon: Trash2,
                  variant: 'destructive',
                  onClick: () => {
                    setTableData((prev) => prev.filter((u) => !selectedUserIds.includes(u.id)));
                    showNotification(`Deleted ${selectedUserIds.length} records`);
                    setSelectedUserIds([]);
                  },
                },
              ]}
              toolbarRightSlot={
                <AppTooltip content="Export filtered dataset to CSV">
                  <Button variant="outline" size="sm" className="gap-1.5 h-9" onClick={() => showNotification('Dataset exported to CSV')}>
                    <Download className="size-3.5" />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                </AppTooltip>
              }
            />
          </div>
        )}

        {/* ====================================================================
            TAB 2: STATUS BADGES & AVATARS
            ==================================================================== */}
        {activeTab === 'badges-avatars' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <WidgetCard title="Standardized Status Badges" subtitle="Accessible semantic status indicators with pulse dots">
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">Standard Variants (MD)</span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <StatusBadge status="active" />
                    <StatusBadge status="approved" />
                    <StatusBadge status="pending" />
                    <StatusBadge status="inactive" />
                    <StatusBadge status="draft" />
                    <StatusBadge status="suspended" />
                    <StatusBadge status="rejected" />
                    <StatusBadge status="archived" />
                  </div>
                </div>

                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">Compact Variants (SM)</span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <StatusBadge status="active" size="sm" />
                    <StatusBadge status="pending" size="sm" />
                    <StatusBadge status="inactive" size="sm" />
                    <StatusBadge status="suspended" size="sm" />
                  </div>
                </div>
              </div>
            </WidgetCard>

            <WidgetCard title="Avatar Component" subtitle="Image fallbacks, sizes, and presence status indicators">
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">Presence Indicators</span>
                  <div className="mt-2.5 flex items-center gap-3">
                    <Avatar name="Sarah Connor" presence="online" size="md" />
                    <Avatar name="Alex Murphy" presence="busy" size="md" />
                    <Avatar name="Ellen Ripley" presence="away" size="md" />
                    <Avatar name="Rick Deckard" presence="offline" size="md" />
                  </div>
                </div>

                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">Size Scale</span>
                  <div className="mt-2.5 flex items-center gap-3">
                    <Avatar name="XS" size="xs" />
                    <Avatar name="SM" size="sm" />
                    <Avatar name="MD" size="md" />
                    <Avatar name="LG" size="lg" />
                    <Avatar name="XL" size="xl" />
                  </div>
                </div>
              </div>
            </WidgetCard>
          </div>
        )}

        {/* ====================================================================
            TAB 3: BREADCRUMBS & TOOLTIPS
            ==================================================================== */}
        {activeTab === 'breadcrumbs-tooltips' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <WidgetCard title="Breadcrumb Navigation Hierarchy" subtitle="Standardized page pathway and accessibility">
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">Standard Hierarchy</span>
                  <div className="mt-2.5 rounded-lg border border-border p-3 bg-muted/20">
                    <Breadcrumbs
                      items={[
                        { label: 'Organizations', href: '#' },
                        { label: 'North America Branch', href: '#' },
                        { label: 'Engineering Team', href: '#' },
                        { label: 'Member Profile' },
                      ]}
                    />
                  </div>
                </div>
              </div>
            </WidgetCard>

            <WidgetCard title="Declarative Tooltip Wrapper" subtitle="Zero-boilerplate accessible hover tooltips">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Wrap any element with <code>&lt;AppTooltip content="..."&gt;</code> to provide accessible context on hover and focus.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <AppTooltip content="Tooltip positioned on top" side="top">
                    <Button variant="outline" size="sm">Hover Top</Button>
                  </AppTooltip>

                  <AppTooltip content="Tooltip positioned on right" side="right">
                    <Button variant="outline" size="sm">Hover Right</Button>
                  </AppTooltip>

                  <AppTooltip content="Tooltip positioned on bottom" side="bottom">
                    <Button variant="outline" size="sm">Hover Bottom</Button>
                  </AppTooltip>

                  <AppTooltip content="Tooltip positioned on left" side="left">
                    <Button variant="outline" size="sm">Hover Left</Button>
                  </AppTooltip>
                </div>
              </div>
            </WidgetCard>
          </div>
        )}
      </PageShell>
    </AdminLayout>
  );
}
