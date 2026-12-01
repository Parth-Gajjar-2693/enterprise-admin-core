import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity,
  Layers,
  BriefcaseBusiness,
  CircleUserRound,
  FileClock,
  KeyRound,
  LogOut,
  MapPin,
  Network,
  Shield,
} from 'lucide-react';
import { ThemeToggle } from '@/theme/ThemeToggle';
import { BrandSelector } from '@/theme/BrandSelector';
import { DensityToggle } from '@/theme/DensityToggle';
import { SkipToContent } from '@/components/shared/SkipToContent';
import { cn } from '@/lib/utils';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  active?: boolean;
  onClick?: () => void;
}

export interface AdminLayoutProps {
  children: React.ReactNode;
  activeNavId?: string;
  onNavigate?: (id: string) => void;
  navigationMode?: 'default' | 'workspace';
  currentUser?: { name: string; role?: string };
  onLogout?: () => void;
}

const WORKSPACE_NAV_ITEMS: { section: string; items: NavItem[] }[] = [
  {
    section: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    section: 'Organization',
    items: [
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'companies', label: 'Companies', icon: Building2 },
      { id: 'departments', label: 'Departments', icon: Network },
      { id: 'branches', label: 'Branches', icon: MapPin },
    ],
  },
  {
    section: 'Access Control',
    items: [
      { id: 'roles', label: 'Roles', icon: Shield },
      { id: 'permissions', label: 'Permissions', icon: KeyRound },
    ],
  },
  {
    section: 'Operations',
    items: [
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'activity-logs', label: 'Activity Logs', icon: FileClock },
      { id: 'profile', label: 'My Profile', icon: CircleUserRound },
    ],
  },
  {
    section: 'System',
    items: [
      { id: 'company-settings', label: 'Company Settings', icon: BriefcaseBusiness },
      { id: 'general-settings', label: 'General Settings', icon: Settings },
      { id: 'showcase', label: 'Configuration Showcase', icon: Layers, badge: 'Core' },
    ],
  },
];

export function AdminLayout({
  children,
  activeNavId = 'dashboard',
  onNavigate,
  navigationMode = 'default',
  currentUser,
  onLogout,
}: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const defaultNavItems: { section: string; items: NavItem[] }[] = [
    {
      section: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'analytics', label: 'Analytics', icon: Activity, badge: 'Live' },
      ],
    },
    {
      section: 'Core Modules',
      items: [
        { id: 'users', label: 'User Directory', icon: Users, badge: 24 },
        { id: 'organizations', label: 'Organizations', icon: Building2 },
        { id: 'files', label: 'File Repository', icon: FileText },
      ],
    },
    {
      section: 'System',
      items: [
        { id: 'permissions', label: 'Access Control', icon: ShieldCheck },
        { id: 'settings', label: 'Configuration', icon: Settings },
      ],
    },
  ];
  const navItems =
    navigationMode === 'workspace' ? WORKSPACE_NAV_ITEMS : defaultNavItems;
  const userInitials = currentUser?.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const userRoleLabel =
    currentUser?.role === 'super_admin'
      ? 'Administrator'
      : currentUser?.role
          ?.split('_')
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(' ');

  return (
    <div className="relative flex min-h-screen w-full bg-background text-foreground antialiased">
      <SkipToContent contentId="main-content" />

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          role="presentation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* ====================================================================
          Sidebar (Responsive: Drawer on Mobile, Collapsible on Desktop)
          ==================================================================== */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out lg:static',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Sidebar Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-lg text-primary-foreground shadow-xs',
                navigationMode === 'workspace'
                  ? 'bg-gradient-to-br from-indigo-500 to-blue-700'
                  : 'bg-primary'
              )}
            >
              {navigationMode === 'workspace' ? (
                <span className="text-sm font-bold tracking-tight">N</span>
              ) : (
                <Layers className="size-5" />
              )}
            </div>
            {!collapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                  {navigationMode === 'workspace' ? 'NSTACK SOFTECH' : 'Enterprise Core'}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {navigationMode === 'workspace' ? 'Operations Workspace' : 'Admin Platform'}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex size-8 items-center justify-center rounded-md hover:bg-sidebar-accent lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav
          className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
          aria-label="Sidebar Navigation"
        >
          {navItems.map((group) => (
            <div key={group.section} className="space-y-1">
              {!collapsed && (
                <h2 className="px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.section}
                </h2>
              )}
              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeNavId === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate?.(item.id);
                      setMobileOpen(false);
                    }}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                      isActive
                        ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-xs'
                        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      collapsed && 'justify-center px-2'
                    )}
                  >
                    <IconComponent className="size-4.5 shrink-0" />
                    {!collapsed && (
                      <span className="truncate text-left">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span
                        className={cn(
                          'ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          isActive
                            ? 'bg-background/20 text-sidebar-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer / Collapse Toggle */}
        <div className="hidden border-t border-sidebar-border p-3 lg:block">
          {navigationMode === 'workspace' && !collapsed && (
            <div className="mb-2 rounded-lg border border-sidebar-border bg-sidebar-accent/50 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-sidebar-foreground">Main workspace</span>
              </div>
              <p className="mt-1 pl-4 text-[10px] text-muted-foreground">All systems operational</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <>
                <ChevronLeft className="size-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ====================================================================
          Main Application Area
          ==================================================================== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex size-9 items-center justify-center rounded-lg border border-border lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="size-5" />
            </button>

            {/* Quick Search Bar */}
            <div className="relative hidden w-64 md:block lg:w-80">
              <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder={
                  navigationMode === 'workspace'
                    ? 'Search people, teams, activity...'
                    : 'Search resources, records (Ctrl+K)...'
                }
                aria-label={navigationMode === 'workspace' ? 'Search workspace' : 'Search resources'}
                className="h-9 w-full rounded-lg border border-input bg-muted/30 pr-3 pl-9 text-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
              />
            </div>
          </div>

          {/* Theme & Profile Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {navigationMode === 'default' && (
              <>
                <DensityToggle className="hidden sm:inline-flex" />
                <BrandSelector className="hidden md:inline-flex" />
              </>
            )}
            <ThemeToggle />

            {/* Notification Bell */}
            <button
              type="button"
              className="relative flex size-9 items-center justify-center rounded-lg border border-border hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label="View notifications"
            >
              <Bell className="size-4 text-foreground" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-background" />
            </button>

            {/* User Profile Avatar */}
            {currentUser && (
              <div className="hidden flex-col text-right sm:flex">
                <span className="text-xs font-medium text-foreground">{currentUser.name}</span>
                {userRoleLabel && (
                  <span className="text-[10px] text-muted-foreground">{userRoleLabel}</span>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 pl-2">
              <div className="flex size-8.5 items-center justify-center rounded-full bg-primary font-medium text-xs text-primary-foreground shadow-xs">
                {userInitials || 'AD'}
              </div>
            </div>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="size-4" />
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
