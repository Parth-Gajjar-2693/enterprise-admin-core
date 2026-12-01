import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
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
  Bell,
  AlertCircle,
  Info,
  LayoutDashboard,
  Layers,
  ChevronRight,
  FolderOpen,
  FileText,
  Lock,
  Database,
  Globe,
} from "lucide-react";
import { AdminLayout } from "@/layouts/AdminLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { PageShell } from "@/components/shared/PageShell";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { AppTabs } from "@/components/navigation/AppTabs";
import { AppTooltip } from "@/components/shared/AppTooltip";
import {
  DataTable,
  StatusBadge,
  Avatar,
  TableActions,
  WidgetCard,
} from "@/components/data-display";
import type { DataTableColumn } from "@/components/data-display";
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
} from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { FilterField } from "@/components/data-display/AdvancedFilters";

// Overlay & Interaction Components
import {
  Modal,
  ConfirmDialog,
  Drawer,
  AppDropdownMenu,
  AppPopover,
  CommandMenu,
} from "@/components/overlay";

// Feedback & Status Components
import {
  notify,
  Alert,
  ProgressBar,
  SkeletonItem,
  CardSkeleton,
  FormSkeleton,
  ErrorState,
  EmptyState,
  Spinner,
} from "@/components/feedback";

// Navigation & Layout Components
import { Header, Sidebar } from "@/components/navigation";
import {
  AppAccordion,
  CollapsiblePanel,
  ResponsiveContainer,
  SplitLayout,
} from "@/components/layout";
import { StateManagementShowcase } from "@/components/showcase/StateManagementShowcase";
import { ApiIntegrationShowcase } from "@/components/showcase/ApiIntegrationShowcase";
import { AuthShowcase } from "@/components/showcase/AuthShowcase";
import { AuthorizationShowcase } from "@/components/showcase/AuthorizationShowcase";
import { LoginPage } from "@/pages/auth/LoginPage";
import { hasAnyPermission } from "@/core/permissions";
import {
  DEFAULT_WORKSPACE_MODULE,
  workspaceModuleRegistry,
} from "@/modules";
import type { BusinessModuleId } from "@/modules";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  logoutUser,
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/slices/userSlice";
import { tokenManager } from "@/services/api/tokenManager";
import { BusinessModulesShowcase } from "./components/showcase/BusinessModulesShowcase";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "active" | "pending" | "inactive" | "suspended";
  presence: "online" | "offline" | "busy" | "away";
  joinedDate: string;
  avatarUrl?: string;
}

const MOCK_USERS: UserRecord[] = [
  {
    id: "USR-001",
    name: "Sarah Connor",
    email: "sarah.connor@cyberdyne.com",
    role: "Platform Architect",
    department: "Engineering",
    status: "active",
    presence: "online",
    joinedDate: "2025-01-15",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
  },
  {
    id: "USR-002",
    name: "Alex Murphy",
    email: "alex.murphy@omnicorp.com",
    role: "Security Lead",
    department: "DevSecOps",
    status: "active",
    presence: "busy",
    joinedDate: "2025-02-01",
  },
  {
    id: "USR-003",
    name: "Ellen Ripley",
    email: "ripley@weyland-yutani.com",
    role: "Operations Director",
    department: "Operations",
    status: "active",
    presence: "away",
    joinedDate: "2025-02-14",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face",
  },
  {
    id: "USR-004",
    name: "Rick Deckard",
    email: "deckard@tyrell.corp",
    role: "Compliance Officer",
    department: "Legal",
    status: "pending",
    presence: "offline",
    joinedDate: "2025-03-01",
  },
];

const FILTER_FIELDS: FilterField[] = [
  {
    id: "status",
    label: "Status",
    type: "select",
    placeholder: "All Statuses",
    options: [
      { label: "Active", value: "active" },
      { label: "Pending", value: "pending" },
      { label: "Inactive", value: "inactive" },
    ],
  },
];

function ShowcaseApp({
  onNavigateToWorkspace,
}: {
  onNavigateToWorkspace: () => void;
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("auth");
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
    fullName: "David Bowman",
    email: "bowman@discovery-one.org",
    password: "SuperSecretPassword123",
    bio: "Mission Commander with 12+ years of enterprise operations experience.",
    department: "Engineering",
    skills: ["react", "typescript"],
    leadManager: "USR-001",
    notifications: true,
    roles: ["editor", "approver"],
    accessTier: "standard",
    startDate: "2026-04-01",
    auditRange: { startDate: "2026-01-01", endDate: "2026-03-31" },
    shiftTime: "09:00",
    richBio:
      "<p>David oversees <strong>mission-critical cloud infrastructure</strong> and cross-team integrations.</p><ul><li>Architecture design</li><li>Security auditing</li></ul>",
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      id: "1",
      name: "security_clearance_cert.pdf",
      size: 1024 * 340,
      type: "application/pdf",
    },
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
      showNotification("Form submitted successfully!");
    }, 1000);
  };

  const handleFormReset = () => {
    setFormData({
      fullName: "",
      email: "",
      password: "",
      bio: "",
      department: "",
      skills: [],
      leadManager: "",
      notifications: false,
      roles: [],
      accessTier: "basic",
      startDate: "",
      auditRange: { startDate: "", endDate: "" },
      shiftTime: "",
      richBio: "",
    });
    setUploadedFiles([]);
    showNotification("Form fields cleared.");
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsDeleting(false);
    setIsConfirmOpen(false);
    showNotification("Selected record deleted permanently.");
  };

  const columns: DataTableColumn<UserRecord>[] = [
    {
      id: "user",
      header: "Member / Identity",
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
            <span className="text-[11px] text-muted-foreground">
              {row.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "role",
      header: "Role",
      accessorKey: "role",
      sortable: true,
    },
    {
      id: "department",
      header: "Department",
      accessorKey: "department",
      sortable: true,
      cell: ({ row }) => <Badge variant="outline">{row.department}</Badge>,
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: ({ row }) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      id: "actions",
      header: "Actions",
      canHide: false,
      headerClassName: "text-right",
      className: "text-right",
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
      group: "Quick Navigation",
      items: [
        {
          id: "nav-dashboard",
          label: "Dashboard & Metrics",
          description: "System health, revenue & KPI widgets",
          icon: LayoutGrid,
          shortcut: "G D",
          onSelect: () => {
            setActiveTab("overlay-interaction");
            showNotification("Navigated to Dashboard");
          },
        },
        {
          id: "nav-users",
          label: "User Directory",
          description: "Manage users, access permissions and roles",
          icon: Users,
          shortcut: "G U",
          onSelect: () => {
            setActiveTab("data-table");
            showNotification("Navigated to User Directory");
          },
        },
        {
          id: "nav-forms",
          label: "Form Components Suite",
          description: "Inputs, selects, date pickers, rich editor",
          icon: FileEdit,
          shortcut: "G F",
          onSelect: () => {
            setActiveTab("form-components");
            showNotification("Navigated to Form Components");
          },
        },
      ],
    },
    {
      group: "System Actions",
      items: [
        {
          id: "action-modal",
          label: "Launch Create User Modal",
          icon: User,
          badge: "Modal",
          onSelect: () => setIsModalOpen(true),
        },
        {
          id: "action-drawer",
          label: "Open Details Inspector Drawer",
          icon: SlidersHorizontal,
          badge: "Drawer",
          onSelect: () => setIsDrawerOpen(true),
        },
        {
          id: "action-confirm",
          label: "Trigger Destructive Confirmation",
          icon: ShieldAlert,
          badge: "Dialog",
          onSelect: () => setIsConfirmOpen(true),
        },
      ],
    },
  ];

  return (
    <AdminLayout
      activeNavId="settings"
      onNavigate={(id) => {
        if (id !== "settings") onNavigateToWorkspace();
      }}
    >
      <PageShell maxWidth="xl">
        {/* Navigation Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: t("Common UI"), href: "#" },
            { label: t("Reusable Components"), href: "#" },
            { label: t("Overlay & Interaction") },
          ]}
        />

        {/* Standard Page Header */}
        <PageHeader
          title={t("Common UI: Overlay & Interaction")}
          description={t("Modal dialogs, destructive confirmation alerts, side-panel drawers, context dropdown menus, popovers, and quick command palettes.")}
          badge={
            <Badge
              variant="outline"
              className="border-primary/40 text-primary font-medium"
            >
              {t("7 Overlay Primitives")}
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
                <span>{t("Command Menu")}</span>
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
            {
              id: "overlay-interaction",
              label: t("Overlay & Interaction Suite"),
              icon: Sparkles,
              badge: 7,
            },
            {
              id: "form-components",
              label: t("Form Components"),
              icon: FileEdit,
              badge: 14,
            },
            {
              id: "data-table",
              label: t("Data Display & Listing"),
              icon: FileSpreadsheet,
              badge: tableData.length,
            },
            { id: "badges-avatars", label: t("Badges & Avatars"), icon: Users },
            {
              id: "feedback-status",
              label: t("Feedback & Status"),
              icon: Bell,
              badge: 8,
            },
            {
              id: "navigation-layout",
              label: t("Navigation & Layout"),
              icon: Layers,
              badge: 9,
            },
            {
              id: "state-management",
              label: t("State & Data Handling"),
              icon: Database,
              badge: 11,
            },
            {
              id: "api-integration",
              label: t("API Integration Standards"),
              icon: Globe,
              badge: 15,
            },
            {
              id: "auth",
              label: t("Authentication"),
              icon: KeyRound,
              badge: 11,
            },
            {
              id: "authorization",
              label: t("Authorization"),
              icon: ShieldAlert,
              badge: 10,
            },
            {
              id: "business-modules",
              label: t("Shared Business Modules"),
              icon: LayoutDashboard,
              badge: 12,
            },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />

        {/* ====================================================================
            TAB 1: OVERLAY & INTERACTION COMPONENTS
            ==================================================================== */}
        {activeTab === "overlay-interaction" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* 1. Modal Card */}
              <WidgetCard
                title={t("Modal Dialog")}
                subtitle={t("Popup window with configurable sizes, headers, and footers")}
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Modals focus user attention on a single task while
                    temporarily disabling the main window. Supports sizes{" "}
                    <code>sm</code>, <code>md</code>, <code>lg</code>,{" "}
                    <code>xl</code>, and <code>full</code>.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button
                      onClick={() => setIsModalOpen(true)}
                      className="gap-1.5"
                    >
                      <ExternalLink className="size-3.5" />
                      <span>{t("Open Form Modal")}</span>
                    </Button>
                  </div>
                </div>
              </WidgetCard>

              {/* 2. Confirmation Dialog Card */}
              <WidgetCard
                title={t("Confirmation Dialog")}
                subtitle={t("Alert dialog preventing accidental data loss or destructive actions")}
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Mandatory two-step verification for sensitive operations
                    like permanent record deletion, permission revocations, and
                    configuration resets.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button
                      variant="destructive"
                      onClick={() => setIsConfirmOpen(true)}
                      className="gap-1.5"
                    >
                      <Trash2 className="size-3.5" />
                      <span>{t("Delete Record Flow")}</span>
                    </Button>
                  </div>
                </div>
              </WidgetCard>

              {/* 3. Drawer Card */}
              <WidgetCard
                title={t("Drawer Side Panel")}
                subtitle={t("Slide-out panel for record editing, audit histories, or details inspection")}
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Maintains context while reviewing extensive details or
                    editing forms. Supports <code>right</code>,{" "}
                    <code>left</code>, <code>top</code>, and <code>bottom</code>{" "}
                    anchoring.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsDrawerOpen(true)}
                      className="gap-1.5"
                    >
                      <SlidersHorizontal className="size-3.5" />
                      <span>{t("Open Right Drawer")}</span>
                    </Button>
                  </div>
                </div>
              </WidgetCard>

              {/* 4. Dropdown Menu, Popover & Tooltip Card */}
              <WidgetCard
                title={t("Dropdowns, Popovers & Tooltips")}
                subtitle={t("Floating contextual overlays with keyboard support")}
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Structured menus with icons, keyboard shortcuts, destructive
                    variants, and floating popover cards.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {/* AppDropdownMenu */}
                    <AppDropdownMenu
                      trigger={
                        <Button variant="outline" size="sm">
                          <span>{t("Action Menu")}</span>
                        </Button>
                      }
                      groups={[
                        {
                          label: "Operations",
                          items: [
                            {
                              id: "copy",
                              label: "Duplicate Profile",
                              icon: Copy,
                              shortcut: "⌘C",
                              onClick: () =>
                                showNotification("Record duplicated"),
                            },
                            {
                              id: "email",
                              label: "Send Email Notice",
                              icon: Mail,
                              badge: "New",
                              onClick: () =>
                                showNotification("Email dispatched"),
                            },
                          ],
                        },
                        {
                          label: "Danger Zone",
                          items: [
                            {
                              id: "del",
                              label: "Delete Record",
                              icon: Trash2,
                              variant: "destructive",
                              onClick: () => setIsConfirmOpen(true),
                            },
                          ],
                        },
                      ]}
                    />

                    {/* AppPopover */}
                    <AppPopover
                      title={t("Quick Settings")}
                      description={t("Adjust notification and audit preferences")}
                      trigger={
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <Settings className="size-3.5" />
                          <span>{t("Popover")}</span>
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
                          <span className="font-semibold text-success">
                            Enabled
                          </span>
                        </div>
                      </div>
                    </AppPopover>

                    {/* Tooltip */}
                    <AppTooltip content={t("Contextual helper tooltip")} side="top">
                      <Button variant="ghost" size="icon-sm" aria-label={t("Help")}>
                        <HelpCircle className="size-4 text-muted-foreground" />
                      </Button>
                    </AppTooltip>
                  </div>
                </div>
              </WidgetCard>
            </div>

            {/* Command Palette Card */}
            <WidgetCard
              title={t("Command Menu Palette")}
              subtitle={t("Quick search and keyboard-first navigation for enterprise applications")}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Global Shortcut Listener Active
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Press{" "}
                    <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                      Ctrl+K
                    </kbd>{" "}
                    or{" "}
                    <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                      Cmd+K
                    </kbd>{" "}
                    anywhere in the application to summon the command palette.
                  </p>
                </div>

                <Button
                  onClick={() => setIsCommandOpen(true)}
                  className="gap-1.5 shrink-0"
                >
                  <Command className="size-4" />
                  <span>{t("Open Command Palette")}</span>
                </Button>
              </div>
            </WidgetCard>
          </div>
        )}

        {/* Modal Instance */}
        <Modal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          title={t("Create New Enterprise User")}
          description={t("Provision a new member profile and assign access credentials.")}
          size="lg"
          footer={
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(false)}
              >
                {t("Cancel")}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setIsModalOpen(false);
                  showNotification("User profile created successfully");
                }}
              >
                {t("Confirm Creation")}
              </Button>
            </div>
          }
        >
          <div className="space-y-4 py-2">
            <TextInput
              label={t("Full Name")}
              placeholder="e.g. Ellen Ripley"
              required
            />
            <TextInput
              label={t("Corporate Email")}
              type="email"
              placeholder="ripley@weyland.com"
              required
            />
            <SelectDropdown
              label={t("Assigned Department")}
              options={[
                { label: "Engineering", value: "eng" },
                { label: "Operations", value: "ops" },
                { label: "Compliance", value: "comp" },
              ]}
            />
          </div>
        </Modal>

        {/* Confirmation Dialog Instance */}
        <ConfirmDialog
          open={isConfirmOpen}
          onOpenChange={setIsConfirmOpen}
          variant="destructive"
          title={t("Delete Record Permanently?")}
          description={t("This action cannot be undone. All active sessions, linked files, and directory entries will be purged from the cluster immediately.")}
          confirmText={t("Yes, Delete Permanently")}
          cancelText={t("No, Keep Record")}
          isConfirming={isDeleting}
          onConfirm={handleDeleteConfirm}
        />

        {/* Drawer Instance */}
        <Drawer
          open={isDrawerOpen}
          onOpenChange={setIsDrawerOpen}
          title={t("Record Audit & Properties")}
          description={t("Detailed metadata inspector for USR-001")}
          size="md"
          footer={
            <div className="flex justify-between w-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDrawerOpen(false)}
              >
                {t("Close")}
              </Button>
              <Button size="sm" onClick={() => setIsDrawerOpen(false)}>
                {t("Save Changes")}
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
              label={t("Assigned Security Tier")}
              defaultValue="Enterprise Admin Root"
            />
            <TextareaField
              label={t("Audit Justification")}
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
        {activeTab === "form-components" && (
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
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    onClear={() => setFormData({ ...formData, fullName: "" })}
                    placeholder="e.g. David Bowman"
                    tooltip="Full legal name as it appears on official identity documents"
                  />

                  <TextInput
                    label="Corporate Email Address"
                    type="email"
                    required
                    prefixIcon={Mail}
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="user@enterprise.org"
                  />

                  <TextInput
                    label="System Password"
                    type="password"
                    required
                    prefixIcon={KeyRound}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="Enter security key"
                  />
                </div>

                <TextareaField
                  label="Executive Summary & Bio"
                  rows={3}
                  maxLength={300}
                  showCount
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  placeholder="Provide a brief overview of role responsibilities and background..."
                  description="Keep under 300 characters for directory cards."
                />

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <SelectDropdown
                    label="Department"
                    required
                    value={formData.department}
                    onChange={(val) =>
                      setFormData({ ...formData, department: val })
                    }
                    options={[
                      { label: "Engineering", value: "Engineering" },
                      { label: "DevSecOps", value: "DevSecOps" },
                      { label: "Operations", value: "Operations" },
                      { label: "Product & Design", value: "Product" },
                    ]}
                  />

                  <MultiSelect
                    label="Technical Competencies"
                    placeholder="Select skill tags..."
                    values={formData.skills}
                    onChange={(skills) => setFormData({ ...formData, skills })}
                    options={[
                      { label: "React / Next.js", value: "react" },
                      { label: "TypeScript", value: "typescript" },
                      { label: "Tailwind CSS", value: "tailwind" },
                      { label: "Node.js / Express", value: "nodejs" },
                      { label: "PostgreSQL / SQL", value: "postgres" },
                      { label: "Docker / Kubernetes", value: "docker" },
                    ]}
                    tooltip="Select all domains this team member is certified in"
                  />

                  <SearchableSelect
                    label="Reporting Lead / Manager"
                    placeholder="Search 1,000+ members..."
                    value={formData.leadManager}
                    onChange={(val) =>
                      setFormData({ ...formData, leadManager: val })
                    }
                    options={[
                      { label: "Sarah Connor (Architect)", value: "USR-001" },
                      {
                        label: "Alex Murphy (Security Lead)",
                        value: "USR-002",
                      },
                      {
                        label: "Ellen Ripley (Operations Director)",
                        value: "USR-003",
                      },
                      {
                        label: "Rick Deckard (Compliance Officer)",
                        value: "USR-004",
                      },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <DatePicker
                    label="Effective Start Date"
                    required
                    value={formData.startDate}
                    onChange={(date) =>
                      setFormData({ ...formData, startDate: date })
                    }
                  />

                  <TimePicker
                    label="Shift Core Hours Start"
                    value={formData.shiftTime}
                    onChange={(time) =>
                      setFormData({ ...formData, shiftTime: time })
                    }
                  />

                  <DateRangePicker
                    label="Compliance Audit Range"
                    value={formData.auditRange}
                    onChange={(range) =>
                      setFormData({ ...formData, auditRange: range })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3 rounded-xl border border-border/70 p-4 bg-muted/20">
                  <SwitchField
                    label="Automated Security Alerts"
                    description="Receive email digest upon critical credential rotation"
                    checked={formData.notifications}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, notifications: checked })
                    }
                  />

                  <CheckboxGroup
                    label="Authorized System Permissions"
                    description="Select operational tiers"
                    values={formData.roles}
                    onChange={(roles) => setFormData({ ...formData, roles })}
                    options={[
                      { label: "Content Editor", value: "editor" },
                      { label: "Release Approver", value: "approver" },
                      { label: "Billing Admin", value: "billing" },
                    ]}
                  />

                  <RadioGroup
                    label="Security Access Clearance"
                    description="Enforces MFA & VPN policies"
                    value={formData.accessTier}
                    onChange={(accessTier) =>
                      setFormData({ ...formData, accessTier })
                    }
                    options={[
                      { label: "Standard Tier (SSO + MFA)", value: "standard" },
                      {
                        label: "Elevated Root (Hardware Key)",
                        value: "elevated",
                      },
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
                  onCancel={() => showNotification("Draft discarded.")}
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
        {activeTab === "data-table" && (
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
                  id: "email",
                  label: "Send Email",
                  icon: Mail,
                  onClick: () =>
                    showNotification(
                      `Emailing ${selectedUserIds.length} users`,
                    ),
                },
                {
                  id: "delete",
                  label: "Delete Selected",
                  icon: Trash2,
                  variant: "destructive",
                  onClick: () => {
                    setTableData((prev) =>
                      prev.filter((u) => !selectedUserIds.includes(u.id)),
                    );
                    setSelectedUserIds([]);
                    showNotification("Deleted selected records");
                  },
                },
              ]}
            />
          </div>
        )}

        {/* ====================================================================
            TAB 4: BADGES & AVATARS
            ==================================================================== */}
        {activeTab === "badges-avatars" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <WidgetCard
              title="Status Badges"
              subtitle="Accessible semantic status indicators"
            >
              <div className="flex flex-wrap gap-2">
                <StatusBadge status="active" />
                <StatusBadge status="approved" />
                <StatusBadge status="pending" />
                <StatusBadge status="inactive" />
                <StatusBadge status="suspended" />
              </div>
            </WidgetCard>

            <WidgetCard
              title="Avatars"
              subtitle="Profile images with initials and presence"
            >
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
            TAB 5: FEEDBACK & STATUS COMPONENTS
            ==================================================================== */}
        {activeTab === "feedback-status" && (
          <div className="space-y-6">
            {/* Toast Notifications */}
            <WidgetCard
              title="Toast Notifications"
              subtitle="Triggered via the notify() helper — wraps Sonner with theme sync"
            >
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    notify.success("Changes saved successfully!", {
                      description: "Your profile has been updated.",
                    })
                  }
                  className="rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
                >
                  Success
                </button>
                <button
                  type="button"
                  onClick={() =>
                    notify.error("Failed to delete record", {
                      description: "Permission denied — contact your admin.",
                    })
                  }
                  className="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground hover:bg-destructive/90"
                >
                  Error
                </button>
                <button
                  type="button"
                  onClick={() =>
                    notify.warning("Session expires in 5 minutes", {
                      description: "Save any unsaved work now.",
                    })
                  }
                  className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600"
                >
                  Warning
                </button>
                <button
                  type="button"
                  onClick={() =>
                    notify.info("New version available", {
                      description: "Refresh to get the latest features.",
                    })
                  }
                  className="rounded-md bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
                >
                  Info
                </button>
                <button
                  type="button"
                  onClick={() =>
                    notify.promise(
                      new Promise((resolve) => setTimeout(resolve, 1500)),
                      {
                        loading: "Syncing data…",
                        success: "Sync complete!",
                        error: "Sync failed.",
                      },
                    )
                  }
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Promise
                </button>
              </div>
            </WidgetCard>

            {/* Alert Variants */}
            <WidgetCard
              title="Alert"
              subtitle="Inline banners for important information or warnings"
            >
              <div className="space-y-3">
                <Alert variant="default" title="System Update" icon={Info}>
                  Maintenance window scheduled for Sunday 02:00–04:00 UTC.
                </Alert>
                <Alert
                  variant="success"
                  title="Deployment Successful"
                  dismissible
                >
                  v2.4.1 is now live across all regions.
                </Alert>
                <Alert
                  variant="warning"
                  title="Storage Nearing Limit"
                  dismissible
                >
                  85% of your storage quota is used. Upgrade your plan to avoid
                  service interruption.
                </Alert>
                <Alert
                  variant="destructive"
                  title="Authentication Failed"
                  icon={AlertCircle}
                  action={
                    <button
                      type="button"
                      className="text-xs font-medium underline underline-offset-2"
                    >
                      Reset Password
                    </button>
                  }
                >
                  Invalid credentials provided. Account will be locked after 2
                  more attempts.
                </Alert>
                <Alert variant="info" title="Two-factor Authentication">
                  Enabling 2FA significantly reduces unauthorized access risk.
                </Alert>
              </div>
            </WidgetCard>

            {/* Progress Bar */}
            <WidgetCard
              title="Progress Bar"
              subtitle="Determinate and indeterminate progress indicators"
            >
              <div className="space-y-4">
                <ProgressBar
                  value={72}
                  label="Storage Usage"
                  showValue
                  variant="default"
                />
                <ProgressBar
                  value={45}
                  label="Profile Completion"
                  showValue
                  variant="success"
                  size="sm"
                />
                <ProgressBar
                  value={88}
                  label="Quota Warning"
                  showValue
                  variant="warning"
                />
                <ProgressBar
                  value={23}
                  label="Critical Threshold"
                  showValue
                  variant="destructive"
                  size="lg"
                />
                <ProgressBar
                  indeterminate
                  label="Syncing records…"
                  variant="info"
                />
              </div>
            </WidgetCard>

            {/* Loading Skeletons */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <WidgetCard
                title="Skeleton Variants"
                subtitle="Placeholder content while data loads"
              >
                <div className="space-y-6">
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Skeleton Item
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <SkeletonItem className="size-9 rounded-full shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <SkeletonItem className="h-4 w-40" />
                          <SkeletonItem className="h-3 w-56" />
                          <SkeletonItem className="h-3 w-32" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Card Skeleton
                    </p>
                    <CardSkeleton />
                  </div>
                </div>
              </WidgetCard>
              <WidgetCard
                title="Advanced Skeletons"
                subtitle="Form and detail view placeholders"
              >
                <div className="space-y-6">
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Form Skeleton
                    </p>
                    <FormSkeleton />
                  </div>
                </div>
              </WidgetCard>
            </div>

            {/* Spinners */}
            <WidgetCard
              title="Loading Spinner"
              subtitle="Animated status indicator for async operations"
            >
              <div className="flex flex-wrap items-center gap-6">
                {(["xs", "sm", "md", "lg"] as const).map((size) => (
                  <div
                    key={size}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <Spinner size={size} />
                    <span className="text-xs text-muted-foreground font-mono">
                      {size}
                    </span>
                  </div>
                ))}
                <div className="flex flex-col items-center gap-1.5">
                  <Spinner size="md" label="Loading data…" />
                  <span className="text-xs text-muted-foreground">
                    with label
                  </span>
                </div>
              </div>
            </WidgetCard>

            {/* Error State */}
            <WidgetCard
              title="Error State"
              subtitle="API or application error display with retry"
            >
              <ErrorState
                title="Failed to Load User Directory"
                description="The request to fetch user records timed out. Check your network connection and try again."
                code={503}
                onRetry={() => {
                  notify.info("Retrying…");
                }}
                onBack={() => {
                  notify.info("Going back…");
                }}
              />
            </WidgetCard>

            {/* Empty State */}
            <WidgetCard
              title="Empty State"
              subtitle="Zero-data placeholder with call-to-action"
            >
              <EmptyState
                title="No Records Found"
                description="No users match your current filters. Try adjusting the search criteria or create a new record."
                action={
                  <button
                    type="button"
                    onClick={() => notify.success("Opening create form…")}
                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Create First Record
                  </button>
                }
              />
            </WidgetCard>

            {/* Status Badge (from data-display) */}
            <WidgetCard
              title="Status Badge"
              subtitle="Semantic status indicators — from data-display"
            >
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "active",
                    "approved",
                    "pending",
                    "inactive",
                    "suspended",
                    "draft",
                    "rejected",
                    "archived",
                  ] as const
                ).map((s) => (
                  <StatusBadge key={s} status={s} />
                ))}
              </div>
            </WidgetCard>
          </div>
        )}

        {/* ====================================================================
            TAB 6: NAVIGATION & LAYOUT COMPONENTS
            ==================================================================== */}
        {activeTab === "navigation-layout" && (
          <div className="space-y-6">
            {/* Header */}
            <WidgetCard
              title="Header"
              subtitle="Reusable application-level top bar with logo, nav links, and actions slot"
            >
              <div className="overflow-hidden rounded-lg border border-border">
                <Header
                  logo={
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-md bg-primary flex items-center justify-center">
                        <Layers className="size-4 text-primary-foreground" />
                      </div>
                      <span className="font-semibold text-sm">
                        EnterpriseCore
                      </span>
                    </div>
                  }
                  navItems={[
                    { id: "dashboard", label: "Dashboard", active: true },
                    { id: "users", label: "Users" },
                    { id: "reports", label: "Reports" },
                    { id: "settings", label: "Settings" },
                  ]}
                  actions={
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        className="rounded-md p-1.5 hover:bg-muted"
                        aria-label="Notifications"
                      >
                        <Bell className="size-4 text-muted-foreground" />
                      </button>
                      <Avatar name="Sarah Connor" size="xs" />
                    </div>
                  }
                  sticky={false}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Sticky by default. Accepts <code>logo</code>,{" "}
                <code>navItems</code>, and <code>actions</code> slots. Mobile
                hamburger auto-renders when navItems are provided.
              </p>
            </WidgetCard>

            {/* Sidebar */}
            <WidgetCard
              title="Sidebar"
              subtitle="Configurable nav sidebar with sections, icons, badges, and collapsible mode"
            >
              <div
                className="flex overflow-hidden rounded-lg border border-border"
                style={{ height: 320 }}
              >
                <Sidebar
                  logo={
                    <div className="flex items-center gap-2">
                      <div className="size-6 rounded bg-primary flex items-center justify-center">
                        <LayoutDashboard className="size-3.5 text-primary-foreground" />
                      </div>
                      <span className="font-semibold text-sm">Admin</span>
                    </div>
                  }
                  activeId="users"
                  navSections={[
                    {
                      section: "Overview",
                      items: [
                        {
                          id: "dashboard",
                          label: "Dashboard",
                          icon: LayoutDashboard,
                        },
                        {
                          id: "analytics",
                          label: "Analytics",
                          icon: FileSpreadsheet,
                          badge: "Live",
                        },
                      ],
                    },
                    {
                      section: "Core",
                      items: [
                        { id: "users", label: "Users", icon: Users, badge: 24 },
                        { id: "files", label: "Files", icon: FolderOpen },
                        { id: "reports", label: "Reports", icon: FileText },
                        { id: "settings", label: "Settings", icon: Settings },
                      ],
                    },
                  ]}
                  footer={
                    <div className="flex items-center gap-2">
                      <Avatar name="Sarah Connor" size="xs" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">
                          Sarah Connor
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          Admin
                        </p>
                      </div>
                    </div>
                  }
                />
                <div className="flex-1 bg-muted/20 p-4 flex items-center justify-center text-sm text-muted-foreground">
                  Main content area
                </div>
              </div>
            </WidgetCard>

            {/* Page Header & Breadcrumbs (already complete) */}
            <WidgetCard
              title="Page Header & Breadcrumbs"
              subtitle="Existing shared components — exposed in Navigation & Layout"
            >
              <div className="space-y-4">
                <Breadcrumbs
                  items={[
                    { label: "Dashboard", href: "#" },
                    { label: "Users", href: "#" },
                    { label: "Sarah Connor" },
                  ]}
                />
                <div className="rounded-lg border border-border p-4">
                  <PageHeader
                    title="User Profile"
                    description="View and edit profile details, permissions, and audit history."
                    badge={<StatusBadge status="active" />}
                    actions={
                      <button
                        type="button"
                        className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        Edit Profile
                      </button>
                    }
                  />
                </div>
              </div>
            </WidgetCard>

            {/* Tabs (already complete — AppTabs) */}
            <WidgetCard
              title="Tabs"
              subtitle="Three variants: line (default), pills, segmented"
            >
              <div className="space-y-6">
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Line (Default)
                  </p>
                  <AppTabs
                    tabs={[
                      { id: "profile", label: "Profile", icon: User },
                      { id: "security", label: "Security", icon: Lock },
                      {
                        id: "notifications",
                        label: "Notifications",
                        icon: Bell,
                        badge: 3,
                      },
                    ]}
                    value="profile"
                    onChange={() => {}}
                    variant="line"
                  />
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Pills
                  </p>
                  <AppTabs
                    tabs={[
                      { id: "all", label: "All Records" },
                      { id: "active", label: "Active", badge: 12 },
                      { id: "archived", label: "Archived" },
                    ]}
                    value="active"
                    onChange={() => {}}
                    variant="pills"
                  />
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Segmented
                  </p>
                  <AppTabs
                    tabs={[
                      { id: "grid", label: "Grid" },
                      { id: "list", label: "List" },
                      { id: "kanban", label: "Kanban" },
                    ]}
                    value="grid"
                    onChange={() => {}}
                    variant="segmented"
                  />
                </div>
              </div>
            </WidgetCard>

            {/* Accordion */}
            <WidgetCard
              title="Accordion"
              subtitle="Expand and collapse content sections — single or multi-panel"
            >
              <AppAccordion
                type="single"
                defaultValue="general"
                panels={[
                  {
                    value: "general",
                    title: "General Settings",
                    description: "Basic platform configuration options",
                    icon: <Settings className="size-4" />,
                    children: (
                      <div className="space-y-2 text-sm">
                        <p>
                          Configure application name, timezone, locale, and
                          default currency.
                        </p>
                        <div className="flex gap-2 mt-2">
                          <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs">
                            timezone: UTC+5:30
                          </span>
                          <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs">
                            locale: en-IN
                          </span>
                        </div>
                      </div>
                    ),
                  },
                  {
                    value: "security",
                    title: "Security & Access",
                    description: "MFA, session, and audit log settings",
                    icon: <Lock className="size-4" />,
                    children:
                      "Enable two-factor authentication, configure session timeout durations, and review access audit logs.",
                  },
                  {
                    value: "notifications",
                    title: "Notifications",
                    description: "Email, in-app, and webhook preferences",
                    icon: <Bell className="size-4" />,
                    children:
                      "Configure email digests, in-app notification preferences, and webhook endpoints for critical events.",
                  },
                  {
                    value: "api",
                    title: "API & Integrations",
                    description:
                      "Third-party integrations and API key management",
                    icon: <ChevronRight className="size-4" />,
                    disabled: true,
                    children: "API key management (coming soon).",
                  },
                ]}
              />
            </WidgetCard>

            {/* Collapsible Panel */}
            <WidgetCard
              title="Collapsible Panel"
              subtitle="Toggle-able sections with animated open/close — controlled & uncontrolled"
            >
              <div className="space-y-3">
                <CollapsiblePanel
                  title="Advanced Filters"
                  description="Narrow down records by multiple criteria"
                  icon={<SlidersHorizontal className="size-4" />}
                  headerActions={
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      3 active
                    </span>
                  }
                  defaultOpen={true}
                  variant="default"
                >
                  <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
                    <div className="rounded border border-border p-2">
                      Status: Active
                    </div>
                    <div className="rounded border border-border p-2">
                      Role: Admin
                    </div>
                    <div className="rounded border border-border p-2">
                      Joined: Last 30 days
                    </div>
                  </div>
                </CollapsiblePanel>

                <CollapsiblePanel
                  title="Audit Log Details"
                  description="Recent system events and user actions"
                  icon={<FileText className="size-4" />}
                  defaultOpen={false}
                  variant="ghost"
                >
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex gap-3">
                      <span className="text-muted-foreground">14:23:01</span>
                      <span>User sarah.connor logged in from 192.168.1.42</span>
                    </div>
                    <div className="flex gap-3">
                      <span className="text-muted-foreground">14:19:44</span>
                      <span>
                        Role &apos;editor&apos; assigned to rick.deckard
                      </span>
                    </div>
                  </div>
                </CollapsiblePanel>
              </div>
            </WidgetCard>

            {/* Responsive Container */}
            <WidgetCard
              title="Responsive Container"
              subtitle="Standardized max-width wrapper with configurable padding scales"
            >
              <div className="space-y-3">
                {(["xs", "sm", "md", "lg"] as const).map((size) => (
                  <div
                    key={size}
                    className="rounded border border-dashed border-border"
                  >
                    <ResponsiveContainer
                      maxWidth={size}
                      padding="sm"
                      verticalPadding="sm"
                      className="bg-muted/20"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <code className="font-mono text-primary">
                          maxWidth=&quot;{size}&quot;
                        </code>
                        <span className="text-muted-foreground">
                          {
                            {
                              xs: "max-w-sm",
                              sm: "max-w-3xl",
                              md: "max-w-5xl",
                              lg: "max-w-7xl",
                            }[size]
                          }
                        </span>
                      </div>
                    </ResponsiveContainer>
                  </div>
                ))}
              </div>
            </WidgetCard>

            {/* Split Layout */}
            <WidgetCard
              title="Split Layout"
              subtitle="Two-column layouts with configurable ratios, dividers, and responsive stacking"
            >
              <div className="space-y-6">
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Equal (1/2) with divider
                  </p>
                  <SplitLayout
                    divider
                    gap="md"
                    left={
                      <div className="rounded-lg border border-border bg-muted/20 p-4 text-center text-sm text-muted-foreground">
                        Left Panel — Primary Content
                      </div>
                    }
                    right={
                      <div className="rounded-lg border border-border bg-muted/20 p-4 text-center text-sm text-muted-foreground">
                        Right Panel — Secondary Content
                      </div>
                    }
                  />
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    1/3 — 2/3 split
                  </p>
                  <SplitLayout
                    ratio="1/3"
                    gap="md"
                    left={
                      <div className="rounded-lg border border-border bg-primary/5 p-4 text-xs font-medium text-primary">
                        Sidebar (1/3)
                      </div>
                    }
                    right={
                      <div className="rounded-lg border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                        Main content area (2/3) — forms, tables, detail views
                      </div>
                    }
                  />
                </div>
              </div>
            </WidgetCard>
          </div>
        )}

        {/* ====================================================================
            TAB 7: STATE MANAGEMENT & DATA HANDLING
            ==================================================================== */}
        {activeTab === "state-management" && <StateManagementShowcase />}

        {/* ====================================================================
            TAB 8: API INTEGRATION STANDARDS
            ==================================================================== */}
        {activeTab === "api-integration" && <ApiIntegrationShowcase />}

        {/* ====================================================================
            TAB 9: AUTHENTICATION
            ==================================================================== */}
        {activeTab === "auth" && <AuthShowcase />}

        {/* ====================================================================
            TAB 10: AUTHORIZATION
            ==================================================================== */}
        {activeTab === "authorization" && <AuthorizationShowcase />}

        {/* ====================================================================
            TAB 11: SHARED BUSINESS MODULES
            ==================================================================== */}
        {activeTab === "business-modules" && <BusinessModulesShowcase />}
      </PageShell>
    </AdminLayout>
  );
}

const CONFIGURATION_SHOWCASE_PATH = "/configuration-showcase";

export default function App() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      if (location.pathname !== "/login") {
        navigate("/login", { replace: true });
      }
      return;
    }

    if (
      location.pathname === "/login" ||
      location.pathname === "/" ||
      (!workspaceModuleRegistry.getModuleByPath(location.pathname) &&
        location.pathname !== CONFIGURATION_SHOWCASE_PATH)
    ) {
      navigate(DEFAULT_WORKSPACE_MODULE.route.path, { replace: true });
    }
  }, [currentUser, isAuthenticated, location.pathname, navigate]);

  const isConfigurationShowcase =
    location.pathname === CONFIGURATION_SHOWCASE_PATH;
  const activeModule =
    workspaceModuleRegistry.getModuleByPath(location.pathname) ??
    DEFAULT_WORKSPACE_MODULE;
  const permittedModules = workspaceModuleRegistry.modules.filter((module) =>
    hasAnyPermission(currentUser?.permissions ?? [], module.permissions),
  );
  const navigateToModule = (moduleId: BusinessModuleId) => {
    const module = workspaceModuleRegistry.getModuleById(moduleId);
    if (
      module &&
      hasAnyPermission(currentUser?.permissions ?? [], module.permissions)
    ) {
      navigate(module.route.path);
    }
  };

  if (!isAuthenticated || !currentUser) {
    return <LoginPage presentation="product" />;
  }

  if (isConfigurationShowcase) {
    return (
      <ShowcaseApp
        onNavigateToWorkspace={() =>
          navigate(DEFAULT_WORKSPACE_MODULE.route.path)
        }
      />
    );
  }

  const handleLogout = () => {
    tokenManager.clearTokens();
    dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  return (
    <AdminLayout
      navigationMode="workspace"
      workspaceNavigation={workspaceModuleRegistry.getNavigationGroups(
        permittedModules.map(({ id }) => id),
      )}
      activeNavId={activeModule.id}
      currentUser={currentUser}
      onLogout={handleLogout}
      onNavigate={(id) => {
        if (id === "showcase") {
          navigate(CONFIGURATION_SHOWCASE_PATH);
          return;
        }

        const module = workspaceModuleRegistry.getModuleById(id);
        if (
          module &&
          hasAnyPermission(currentUser.permissions, module.permissions)
        ) {
          navigate(module.route.path);
        }
      }}
    >
      <PageShell maxWidth="xl">
        {hasAnyPermission(currentUser.permissions, activeModule.permissions) ? (
          activeModule.renderPage({
            userName: currentUser.name,
            onNavigate: navigateToModule,
          })
        ) : (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 p-6"
          >
            <h1 className="text-lg font-semibold">Access denied</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your account does not have permission to open this module.
            </p>
          </div>
        )}
      </PageShell>
    </AdminLayout>
  );
}
