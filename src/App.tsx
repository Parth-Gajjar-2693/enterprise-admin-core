import { useState } from 'react';
import {
  TrendingUp,
  Users,
  ShieldCheck,
  DollarSign,
  Download,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  FolderOpen,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageShell } from '@/components/shared/PageShell';
import { StatCard } from '@/components/data-display/StatCard';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Spinner } from '@/components/feedback/Spinner';
import { CardSkeleton, TableSkeleton } from '@/components/feedback/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTheme } from '@/theme';
import { tokens } from '@/theme/tokens';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'components' | 'tokens' | 'states'>('overview');
  const [showLoading, setShowLoading] = useState(false);
  const { brand, mode, density, radius, setRadius } = useTheme();

  return (
    <AdminLayout activeNavId={activeTab === 'overview' ? 'dashboard' : 'analytics'}>
      <PageShell maxWidth="xl">
        {/* Standard Page Header */}
        <PageHeader
          title="UI/UX Design System"
          description="Enterprise Admin Core foundational design tokens, theme engine, and reusable primitives."
          badge={
            <Badge variant="outline" className="border-primary/30 text-primary font-medium">
              v1.0.0 Ready
            </Badge>
          }
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowLoading(!showLoading)}
                className="gap-1.5"
              >
                <RefreshCw className={`size-3.5 ${showLoading ? 'animate-spin' : ''}`} />
                {showLoading ? 'Hide Skeleton' : 'Toggle Skeleton'}
              </Button>
              <Button size="sm" className="gap-1.5">
                <Download className="size-3.5" />
                Export Theme Config
              </Button>
            </div>
          }
        />

        {/* Tab Navigation Navigation */}
        <div className="flex border-b border-border">
          <nav className="flex space-x-6" aria-label="Tabs">
            {[
              { id: 'overview', label: 'Executive Dashboard' },
              { id: 'components', label: 'Component Variants & States' },
              { id: 'tokens', label: 'Design Tokens & Theme Config' },
              { id: 'states', label: 'Empty & Feedback States' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`border-b-2 py-3 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* ====================================================================
            TAB 1: EXECUTIVE DASHBOARD DESIGN
            ==================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Metric KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Revenue"
                value="$128,450.00"
                change={{ value: '+14.2%', trend: 'up', label: 'vs last quarter' }}
                icon={DollarSign}
              />
              <StatCard
                title="Active Users"
                value="24,582"
                change={{ value: '+8.1%', trend: 'up', label: 'monthly active' }}
                icon={Users}
              />
              <StatCard
                title="System Health"
                value="99.98%"
                change={{ value: 'Optimal', trend: 'neutral', label: '30-day uptime' }}
                icon={ShieldCheck}
              />
              <StatCard
                title="Open Incidents"
                value="3"
                change={{ value: '-25%', trend: 'down', label: 'resolved this week' }}
                icon={TrendingUp}
              />
            </div>

            {/* Dashboard Widgets Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <WidgetCard
                title="System Performance & Density"
                subtitle={`Current Density: ${density} | Active Brand: ${brand}`}
                className="lg:col-span-2"
                action={
                  <Button variant="ghost" size="xs">
                    View Details
                  </Button>
                }
              >
                {showLoading ? (
                  <TableSkeleton rows={4} />
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      This core is architected to scale seamlessly between data-dense enterprise applications
                      (ERP / HRMS) and visually spacious interfaces (CMS / CRM). Toggle density in the header bar
                      to observe dynamic layout compaction.
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-lg border border-border bg-muted/30 p-3">
                        <span className="text-xs text-muted-foreground">Active Mode</span>
                        <p className="mt-1 font-semibold text-sm capitalize">{mode}</p>
                      </div>
                      <div className="rounded-lg border border-border bg-muted/30 p-3">
                        <span className="text-xs text-muted-foreground">Corner Radius</span>
                        <p className="mt-1 font-semibold text-sm">{radius} rem ({Math.round(radius * 16)}px)</p>
                      </div>
                      <div className="rounded-lg border border-border bg-muted/30 p-3">
                        <span className="text-xs text-muted-foreground">Brand Engine</span>
                        <p className="mt-1 font-semibold text-sm capitalize">{tokens.colors.brand[brand].name}</p>
                      </div>
                    </div>
                  </div>
                )}
              </WidgetCard>

              {/* Status / Quick Actions */}
              <WidgetCard title="Semantic Status Indicators" subtitle="Accessible feedback palettes">
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success/10 p-3 text-xs">
                    <div className="flex items-center gap-2 text-success font-medium">
                      <CheckCircle2 className="size-4" />
                      <span>Operational / Success</span>
                    </div>
                    <Badge variant="outline" className="border-success/40 text-success bg-background/50">200 OK</Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs">
                    <div className="flex items-center gap-2 text-warning-foreground font-medium">
                      <AlertTriangle className="size-4" />
                      <span>Warning / Threshold Alert</span>
                    </div>
                    <Badge variant="outline" className="border-warning/40 text-warning-foreground bg-background/50">85% Used</Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-info/30 bg-info/10 p-3 text-xs">
                    <div className="flex items-center gap-2 text-info font-medium">
                      <Info className="size-4" />
                      <span>Information / Notice</span>
                    </div>
                    <Badge variant="outline" className="border-info/40 text-info bg-background/50">Notice</Badge>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs">
                    <div className="flex items-center gap-2 text-destructive font-medium">
                      <XCircle className="size-4" />
                      <span>Destructive / Critical</span>
                    </div>
                    <Badge variant="outline" className="border-destructive/40 text-destructive bg-background/50">Error 500</Badge>
                  </div>
                </div>
              </WidgetCard>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: COMPONENT VARIANTS & ACCESSIBILITY
            ==================================================================== */}
        {activeTab === 'components' && (
          <div className="space-y-6">
            <WidgetCard title="Standardized Button Variants" subtitle="Consistent interactive states and sizing">
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Variants</h4>
                  <div className="flex flex-wrap gap-2.5">
                    <Button variant="default">Primary Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="destructive">Destructive</Button>
                    <Button variant="link">Link Style</Button>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Sizes</h4>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button size="xs">Size XS</Button>
                    <Button size="sm">Size SM</Button>
                    <Button size="default">Size Default</Button>
                    <Button size="lg">Size LG</Button>
                    <Button size="icon" aria-label="Search"><Search className="size-4" /></Button>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">States</h4>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button disabled>Disabled State</Button>
                    <Button className="gap-2">
                      <Spinner size="xs" />
                      <span>Loading Action</span>
                    </Button>
                  </div>
                </div>
              </div>
            </WidgetCard>

            <WidgetCard title="Badge & Chip Tokens" subtitle="Entity labeling and meta status tags">
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">Default Badge</Badge>
                <Badge variant="secondary">Secondary Badge</Badge>
                <Badge variant="outline">Outline Badge</Badge>
                <Badge variant="destructive">Destructive Badge</Badge>
              </div>
            </WidgetCard>
          </div>
        )}

        {/* ====================================================================
            TAB 3: DESIGN TOKENS & DYNAMIC CUSTOMIZATION
            ==================================================================== */}
        {activeTab === 'tokens' && (
          <div className="space-y-6">
            <WidgetCard title="Interactive Radius Customizer" subtitle="Modify global corner curvature live">
              <div className="space-y-4 max-w-md">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Curvature:</span>
                  <span className="font-mono text-xs">{radius}rem (~{Math.round(radius * 16)}px)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.25"
                  step="0.125"
                  value={radius}
                  onChange={(e) => setRadius(parseFloat(e.target.value))}
                  className="w-full accent-primary"
                  aria-label="Adjust border radius"
                />
                <div className="flex gap-2">
                  <Button size="xs" variant="outline" onClick={() => setRadius(0)}>Square (0px)</Button>
                  <Button size="xs" variant="outline" onClick={() => setRadius(0.375)}>Subtle (6px)</Button>
                  <Button size="xs" variant="outline" onClick={() => setRadius(0.625)}>Modern (10px)</Button>
                  <Button size="xs" variant="outline" onClick={() => setRadius(1)}>Rounded (16px)</Button>
                </div>
              </div>
            </WidgetCard>

            <WidgetCard title="Typography Scale Hierarchy" subtitle="Standardized font scale via Geist Variable">
              <div className="space-y-4">
                <div className="border-b border-border/40 pb-2">
                  <span className="text-xs font-mono text-muted-foreground">3xl (30px) - Page Titles</span>
                  <h1 className="text-3xl font-bold tracking-tight">Enterprise Admin Architecture</h1>
                </div>
                <div className="border-b border-border/40 pb-2">
                  <span className="text-xs font-mono text-muted-foreground">2xl (24px) - Section Headings</span>
                  <h2 className="text-2xl font-semibold tracking-tight">Multi-Tenant Management Platform</h2>
                </div>
                <div className="border-b border-border/40 pb-2">
                  <span className="text-xs font-mono text-muted-foreground">lg (18px) - Card & Widget Titles</span>
                  <h3 className="text-lg font-medium">Analytics & Performance Metrics</h3>
                </div>
                <div>
                  <span className="text-xs font-mono text-muted-foreground">base (16px) - Body Text</span>
                  <p className="text-base text-muted-foreground">
                    Designed for optimal legibility across desktop, tablet, and mobile views with accessible contrast compliance.
                  </p>
                </div>
              </div>
            </WidgetCard>
          </div>
        )}

        {/* ====================================================================
            TAB 4: EMPTY & LOADING FEEDBACK STATES
            ==================================================================== */}
        {activeTab === 'states' && (
          <div className="space-y-6">
            <WidgetCard title="Standard Empty State Component" subtitle="Consistent visual guidance when data is empty">
              <EmptyState
                title="No organizations found"
                description="Get started by onboarding your first company or syncing with directory services."
                icon={FolderOpen}
                action={
                  <Button size="sm" className="gap-1.5">
                    <Plus className="size-3.5" />
                    Create Organization
                  </Button>
                }
                secondaryAction={
                  <Button variant="outline" size="sm">
                    Import Records
                  </Button>
                }
              />
            </WidgetCard>

            <WidgetCard title="Skeleton Loading States" subtitle="Content placeholders during asynchronous fetching">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CardSkeleton />
                <CardSkeleton />
              </div>
            </WidgetCard>
          </div>
        )}
      </PageShell>
    </AdminLayout>
  );
}
