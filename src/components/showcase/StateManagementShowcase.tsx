import { useState } from 'react';
import {
  Database,
  RefreshCw,
  Zap,
  AlertTriangle,
  Trash2,
  Edit3,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectCurrentUser,
  updateUserProfile,
  setActiveCompany,
  selectUserPermissions,
} from '@/store/slices/userSlice';
import {
  setDensity,
  setPageSize,
  setNotificationsSound,
} from '@/store/slices/preferencesSlice';
import {
  startLoading,
  stopLoading,
  selectIsGlobalLoading,
} from '@/store/slices/loadingSlice';
import {
  recordError,
  clearLastError,
  selectLastError,
  selectErrorHistory,
} from '@/store/slices/errorSlice';
import {
  usersAdapter,
  type UserEntity,
} from '@/services/api/endpoints/usersApi';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useLocalPagination } from '@/hooks/useLocalPagination';
import { usePersistentState } from '@/hooks/usePersistentState';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { notify } from '@/components/feedback/Toast';

const MOCK_INITIAL_ENTITIES: UserEntity[] = [
  {
    id: 'USR-101',
    name: 'Sarah Connor',
    email: 'sarah.connor@cyberdyne.com',
    role: 'super_admin',
    department: 'Engineering',
    status: 'active',
    presence: 'online',
    joinedDate: '2025-01-15',
  },
  {
    id: 'USR-102',
    name: 'Alex Murphy',
    email: 'alex.murphy@omnicorp.com',
    role: 'admin',
    department: 'DevSecOps',
    status: 'active',
    presence: 'busy',
    joinedDate: '2025-02-01',
  },
  {
    id: 'USR-103',
    name: 'Rick Deckard',
    email: 'deckard@tyrell.corp',
    role: 'manager',
    department: 'Compliance',
    status: 'pending',
    presence: 'offline',
    joinedDate: '2025-03-01',
  },
];

export function StateManagementShowcase() {
  const dispatch = useAppDispatch();

  // 1. Global User & Tenant State
  const currentUser = useAppSelector(selectCurrentUser);
  const permissions = useAppSelector(selectUserPermissions);
  const activeCompanyId = useAppSelector((s) => s.user.activeCompanyId);

  // 2. Preferences & Persistence State
  const density = useAppSelector((s) => s.preferences.density);
  const pageSize = useAppSelector((s) => s.preferences.pageSize);
  const notificationsSound = useAppSelector((s) => s.preferences.notificationsSound);

  // 3. Global Loading State
  const isGlobalLoading = useAppSelector(selectIsGlobalLoading);

  // 4. Central Error State
  const lastError = useAppSelector(selectLastError);
  const errorHistory = useAppSelector(selectErrorHistory);

  // 5. Normalized Data State (Demonstrating createEntityAdapter)
  const [normalizedUsers, setNormalizedUsers] = useState(() =>
    usersAdapter.setAll(usersAdapter.getInitialState(), MOCK_INITIAL_ENTITIES)
  );

  // 6. Local State Management Hooks
  const localModal = useDisclosure();
  const [persistentDraft, setPersistentDraft] = usePersistentState<string>(
    'eac_draft_note',
    'Enterprise Admin Core draft note saved automatically in localStorage.'
  );

  const localPaginationItems = Array.from({ length: 28 }, (_, i) => ({
    id: `ITEM-${i + 1}`,
    title: `Local Resource #${i + 1}`,
    category: i % 2 === 0 ? 'ERP Module' : 'CRM Entity',
  }));

  const pagination = useLocalPagination({
    items: localPaginationItems,
    initialPage: 1,
    initialPageSize: 5,
  });

  // Optimistic Update Simulation
  const handleOptimisticUpdate = (id: string, newRole: string) => {
    // 1. Immediately mutate local normalized cache
    const previousState = normalizedUsers;
    setNormalizedUsers((curr) =>
      usersAdapter.updateOne(curr, { id, changes: { role: newRole } })
    );
    notify.info('Optimistic update applied immediately to cache', {
      description: `User ${id} role updated to "${newRole}".`,
    });

    // 2. Simulate server response
    setTimeout(() => {
      notify.success('Server confirmed update', {
        description: `Cache synchronized with database for ${id}.`,
      });
    }, 1200);
  };

  const handleOptimisticDelete = (id: string) => {
    const backup = normalizedUsers;
    setNormalizedUsers((curr) => usersAdapter.removeOne(curr, id));
    notify.warning('Optimistically removed from normalized cache', {
      description: `Item ${id} hidden immediately.`,
    });

    // Simulate 20% failure probability to showcase rollback
    setTimeout(() => {
      notify.success(`Delete confirmed for ${id}`);
    }, 1000);
  };

  const handleSimulateApiError = () => {
    dispatch(
      recordError({
        message: 'Database query timeout: 504 Gateway Timeout while syncing audit log.',
        code: 504,
      })
    );
    notify.error('API Error Dispatched', {
      description: 'Recorded to Redux errorSlice & visible in Error History.',
    });
  };

  const handleTriggerLoading = () => {
    dispatch(startLoading('demo-sync'));
    setTimeout(() => {
      dispatch(stopLoading('demo-sync'));
      notify.success('Background operation finished');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* ─── ROW 1: REDUX TOOLKIT & GLOBAL STATE ──────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <WidgetCard
          title="Global User & Permissions State"
          subtitle="Redux Toolkit userSlice with memoized selectors and RBAC"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-3">
              <div>
                <p className="text-sm font-semibold">{currentUser?.name}</p>
                <p className="text-xs text-muted-foreground">{currentUser?.email}</p>
              </div>
              <Badge variant="outline" className="capitalize">
                {currentUser?.role}
              </Badge>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Active Tenant / Company Context
              </p>
              <div className="flex flex-wrap gap-2">
                {['CMP-001 (Acme Corp)', 'CMP-002 (Globex)', 'CMP-003 (Initech)'].map(
                  (comp) => {
                    const id = comp.split(' ')[0];
                    const isActive = activeCompanyId === id;
                    return (
                      <Button
                        key={id}
                        size="sm"
                        variant={isActive ? 'default' : 'outline'}
                        onClick={() => dispatch(setActiveCompany(id))}
                        className="text-xs"
                      >
                        {comp}
                      </Button>
                    );
                  }
                )}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Role-Based Permissions ({permissions.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {permissions.map((perm) => (
                  <span
                    key={perm}
                    className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  dispatch(
                    updateUserProfile({
                      name: currentUser?.name === 'Sarah Connor' ? 'Sarah Connor (Lead)' : 'Sarah Connor',
                    })
                  )
                }
              >
                <Edit3 className="mr-1.5 size-3.5" />
                Toggle Display Name in Redux
              </Button>
            </div>
          </div>
        </WidgetCard>

        {/* ─── ROW 1 RIGHT: PERSISTENCE & PREFERENCES ──────────────────────── */}
        <WidgetCard
          title="State Persistence Middleware"
          subtitle="Selected slices automatically synchronized with localStorage"
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-3">
                Changes to these preferences persist through browser refreshes via the custom{' '}
                <code>createPersistenceMiddleware</code> with debounced disk write.
              </p>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">Table Density</p>
                    <p className="text-xs text-muted-foreground">Active: {density}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant={density === 'comfortable' ? 'default' : 'outline'}
                      onClick={() => dispatch(setDensity('comfortable'))}
                    >
                      Comfortable
                    </Button>
                    <Button
                      size="sm"
                      variant={density === 'compact' ? 'default' : 'outline'}
                      onClick={() => dispatch(setDensity('compact'))}
                    >
                      Compact
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">Default Page Size</p>
                    <p className="text-xs text-muted-foreground">Rows per view: {pageSize}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {[10, 25, 50].map((size) => (
                      <Button
                        key={size}
                        size="sm"
                        variant={pageSize === size ? 'default' : 'outline'}
                        onClick={() => dispatch(setPageSize(size))}
                      >
                        {size}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">Notification Sounds</p>
                    <p className="text-xs text-muted-foreground">
                      Status: {notificationsSound ? 'Enabled' : 'Muted'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => dispatch(setNotificationsSound(!notificationsSound))}
                  >
                    Toggle Sound
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </WidgetCard>
      </div>

      {/* ─── ROW 2: DATA NORMALIZATION & OPTIMISTIC UPDATES ───────────────────── */}
      <WidgetCard
        title="Data Normalization & Optimistic Updates"
        subtitle="createEntityAdapter maintains normalized tables ({ ids, entities }) with instant UI updates"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-primary" />
              <span className="text-xs text-muted-foreground font-mono">
                Normalized IDs: [{normalizedUsers.ids.join(', ')}]
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setNormalizedUsers(
                  usersAdapter.setAll(usersAdapter.getInitialState(), MOCK_INITIAL_ENTITIES)
                )
              }
            >
              <RefreshCw className="mr-1.5 size-3.5" />
              Reset Normalized State
            </Button>
          </div>

          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border font-medium text-muted-foreground">
                <tr>
                  <th className="p-3">User ID</th>
                  <th className="p-3">Name & Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Optimistic Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {normalizedUsers.ids.map((id) => {
                  const user = normalizedUsers.entities[id];
                  if (!user) return null;
                  return (
                    <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3 font-mono font-medium text-foreground">{user.id}</td>
                      <td className="p-3">
                        <p className="font-medium text-foreground">{user.name}</p>
                        <p className="text-[11px] text-muted-foreground">{user.email}</p>
                      </td>
                      <td className="p-3">
                        <Badge variant="outline">{user.role}</Badge>
                      </td>
                      <td className="p-3">
                        <StatusBadge status={user.status} size="sm" />
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() =>
                              handleOptimisticUpdate(
                                user.id,
                                user.role === 'admin' ? 'manager' : 'admin'
                              )
                            }
                          >
                            <Zap className="mr-1 size-3 text-amber-500" />
                            Flip Role
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-7 text-xs"
                            onClick={() => handleOptimisticDelete(user.id)}
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </WidgetCard>

      {/* ─── ROW 3: LOADING & ERROR STATE MANAGEMENT ─────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <WidgetCard
          title="Loading State Management"
          subtitle="Tracks active background requests and scoped operations"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium">Global Loading Indicator</p>
                <p className="text-xs text-muted-foreground">
                  Status: {isGlobalLoading ? 'Processing Request...' : 'Idle'}
                </p>
              </div>
              <Badge variant={isGlobalLoading ? 'default' : 'outline'}>
                {isGlobalLoading ? 'Active' : 'Standby'}
              </Badge>
            </div>

            <div className="flex gap-2">
              <Button size="sm" onClick={handleTriggerLoading} disabled={isGlobalLoading}>
                <RefreshCw className={`mr-1.5 size-3.5 ${isGlobalLoading ? 'animate-spin' : ''}`} />
                Trigger 2s Async Operation
              </Button>
            </div>
          </div>
        </WidgetCard>

        <WidgetCard
          title="Central Error State Management"
          subtitle="Intercepts failures, updates errorSlice, and logs error audit"
        >
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button size="sm" variant="destructive" onClick={handleSimulateApiError}>
                <AlertTriangle className="mr-1.5 size-3.5" />
                Simulate 504 API Error
              </Button>
              {lastError && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => dispatch(clearLastError())}
                >
                  Clear Latest
                </Button>
              )}
            </div>

            {lastError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                <div className="flex items-center justify-between font-semibold">
                  <span>Error Code: {lastError.code}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(lastError.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="mt-1">{lastError.message}</p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No active error in store.</p>
            )}

            {errorHistory.length > 0 && (
              <div>
                <p className="mb-1 text-[11px] font-semibold text-muted-foreground uppercase">
                  Recent Error Audit ({errorHistory.length})
                </p>
                <ul className="space-y-1 font-mono text-[11px] text-muted-foreground">
                  {errorHistory.slice(0, 3).map((item) => (
                    <li key={item.id} className="truncate">
                      [{new Date(item.timestamp).toLocaleTimeString()}] {item.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </WidgetCard>
      </div>

      {/* ─── ROW 4: LOCAL STATE MANAGEMENT HOOKS ──────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* useDisclosure */}
        <WidgetCard
          title="useDisclosure Hook"
          subtitle="Manages toggle/open/close states"
        >
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Current state:{' '}
              <strong className="text-foreground">{localModal.isOpen ? 'OPEN' : 'CLOSED'}</strong>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={localModal.toggle}>
                Toggle
              </Button>
              <Button size="sm" variant="outline" onClick={localModal.open}>
                Open
              </Button>
              <Button size="sm" variant="outline" onClick={localModal.close}>
                Close
              </Button>
            </div>
            {localModal.isOpen && (
              <div className="rounded-md border border-primary/30 bg-primary/5 p-2 text-xs text-primary">
                Component revealed via <code>useDisclosure</code>.
              </div>
            )}
          </div>
        </WidgetCard>

        {/* useLocalPagination */}
        <WidgetCard
          title="useLocalPagination Hook"
          subtitle="Client-side list pagination"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <span>Total: {pagination.totalItems} items</span>
            </div>

            <div className="space-y-1">
              {pagination.currentItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded border border-border p-1.5 text-xs"
                >
                  <span className="font-medium">{item.title}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {item.category}
                  </Badge>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={pagination.prevPage}
                disabled={!pagination.canPrevPage}
                className="h-7 text-xs"
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={pagination.nextPage}
                disabled={!pagination.canNextPage}
                className="h-7 text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        </WidgetCard>

        {/* usePersistentState */}
        <WidgetCard
          title="usePersistentState Hook"
          subtitle="Synced across browser tabs"
        >
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Edits automatically persist in <code>localStorage</code> and sync live across browser tabs:
            </p>
            <textarea
              value={persistentDraft}
              onChange={(e) => setPersistentDraft(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-border bg-background p-2 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPersistentDraft('')}
                className="h-7 text-xs"
              >
                Clear Note
              </Button>
            </div>
          </div>
        </WidgetCard>
      </div>
    </div>
  );
}
