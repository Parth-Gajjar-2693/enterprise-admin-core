import { useState, useId } from 'react';
import {
  Globe,
  Server,
  FileUp,
  Search,
  Filter,
  ArrowUpDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Tag,
  Layers,
  Sliders,
  Send,
  Eye,
  Lock,
} from 'lucide-react';
import { API_CONFIG, type Environment } from '@/config/api.config';
import { serializeQueryParams, buildStandardHeaders } from '@/services/api/interceptors';
import { tokenManager } from '@/services/api/tokenManager';
import type { QueryParams, ApiErrorResponse, FileUploadResponse } from '@/types/api.types';
import { WidgetCard } from '@/components/data-display/WidgetCard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/feedback/ProgressBar';
import { notify } from '@/components/feedback/Toast';

const MOCK_AUDIT_LOGS = [
  {
    id: 'LOG-001',
    action: 'USER_LOGIN',
    module: 'Authentication',
    actor: 'sarah.connor@cyberdyne.com',
    ipAddress: '192.168.1.101',
    status: 'success' as const,
    timestamp: '2026-11-30 14:20:15',
  },
  {
    id: 'LOG-002',
    action: 'TENANT_UPDATED',
    module: 'Organizations',
    actor: 'alex.murphy@omnicorp.com',
    ipAddress: '10.0.4.12',
    status: 'success' as const,
    timestamp: '2026-11-30 14:15:30',
  },
  {
    id: 'LOG-003',
    action: 'PERMISSION_REVOKED',
    module: 'Security',
    actor: 'system',
    ipAddress: '127.0.0.1',
    status: 'warning' as const,
    timestamp: '2026-11-30 13:45:00',
  },
  {
    id: 'LOG-004',
    action: 'PASSWORD_FAILED',
    module: 'Authentication',
    actor: 'unknown@intruder.net',
    ipAddress: '203.0.113.42',
    status: 'error' as const,
    timestamp: '2026-11-30 13:10:22',
  },
];

export function ApiIntegrationShowcase() {
  // ─── 1. Environment Config State ──────────────────────────────────────────
  const [selectedEnv, setSelectedEnv] = useState<Environment>('development');
  const [activeTenantId, setActiveTenantId] = useState('TENANT-ACME-01');

  // ─── 2. Query Params State ────────────────────────────────────────────────
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: 1,
    pageSize: 10,
    search: '',
    sortBy: 'timestamp',
    sortOrder: 'desc',
    filters: {
      status: '',
    },
  });

  // ─── 3. File Upload Simulation State ──────────────────────────────────────
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadedFileResult, setUploadedFileResult] = useState<FileUploadResponse | null>(null);

  // ─── 4. Cache Tags State ──────────────────────────────────────────────────
  const [cacheTags, setCacheTags] = useState<
    Array<{ type: string; id: string; status: 'fresh' | 'stale' | 'invalidated' }>
  >([
    { type: 'AuditLog', id: 'LIST', status: 'fresh' },
    { type: 'User', id: 'LIST', status: 'fresh' },
    { type: 'User', id: 'USR-101', status: 'fresh' },
    { type: 'File', id: 'LIST', status: 'fresh' },
  ]);

  // ─── 5. Error Contract Viewer State ───────────────────────────────────────
  const [simulatedError, setSimulatedError] = useState<ApiErrorResponse | null>(null);

  // Build live request headers preview
  const liveHeaders = (() => {
    const headers = new Headers();
    tokenManager.setActiveTenantId(activeTenantId);
    buildStandardHeaders(headers, activeTenantId);
    const obj: Record<string, string> = {};
    headers.forEach((val, key) => {
      obj[key] = val;
    });
    return obj;
  })();

  // Serialized live query URL
  const serializedQuery = serializeQueryParams(queryParams);

  // Simulated File Upload with progress
  const handleSimulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    setUploadedFileResult(null);

    let current = 0;
    const interval = setInterval(() => {
      current += 20;
      setUploadProgress(current);

      if (current >= 100) {
        clearInterval(interval);
        setIsUploading(false);
        const result: FileUploadResponse = {
          id: `file_${Date.now()}`,
          fileName: 'q4_enterprise_financial_audit.pdf',
          fileSize: 2450000,
          mimeType: 'application/pdf',
          fileUrl: 'https://storage.enterprise.com/blobs/q4_audit_2026.pdf',
          uploadedAt: new Date().toISOString(),
        };
        setUploadedFileResult(result);
        notify.success('File uploaded successfully', {
          description: 'Multipart/form-data payload committed to cloud storage.',
        });
        // Invalidate File cache tag
        handleInvalidateTag('File', 'LIST');
      }
    }, 250);
  };

  // Cache Tag Invalidation
  const handleInvalidateTag = (type: string, id: string) => {
    setCacheTags((prev) =>
      prev.map((tag) =>
        tag.type === type && tag.id === id ? { ...tag, status: 'invalidated' } : tag
      )
    );
    notify.info(`Cache Tag Invalidated: [${type}:${id}]`, {
      description: 'Triggering background refetch to synchronize client cache.',
    });

    // Auto-refresh tag to fresh after refetch
    setTimeout(() => {
      setCacheTags((prev) =>
        prev.map((tag) =>
          tag.type === type && tag.id === id ? { ...tag, status: 'fresh' } : tag
        )
      );
    }, 1200);
  };

  // Simulate Error Envelope
  const handleSimulateError = (type: '400' | '401' | '422' | '500') => {
    const timestamp = new Date().toISOString();
    const reqId = `req_${Date.now()}_err`;

    switch (type) {
      case '422':
        setSimulatedError({
          success: false,
          message: 'The submitted payload failed 2 validation rules.',
          statusCode: 422,
          errorCode: 'VALIDATION_FAILED',
          errors: [
            { field: 'email', message: 'Corporate email format is required', code: 'INVALID_FORMAT' },
            { field: 'fiscalYear', message: 'Fiscal year must not be in the past', code: 'MIN_VALUE' },
          ],
          timestamp,
          path: '/api/v1/users',
          requestId: reqId,
        });
        break;
      case '401':
        setSimulatedError({
          success: false,
          message: 'Access token expired or signature invalid. Reauth required.',
          statusCode: 401,
          errorCode: 'TOKEN_EXPIRED',
          timestamp,
          path: '/api/v1/auth/me',
          requestId: reqId,
        });
        break;
      case '400':
        setSimulatedError({
          success: false,
          message: 'Malformed request syntax or missing required query parameter.',
          statusCode: 400,
          errorCode: 'BAD_REQUEST',
          timestamp,
          path: '/api/v1/audit-logs',
          requestId: reqId,
        });
        break;
      case '500':
      default:
        setSimulatedError({
          success: false,
          message: 'Internal server error while executing transactional write.',
          statusCode: 500,
          errorCode: 'INTERNAL_SERVER_ERROR',
          timestamp,
          path: '/api/v1/data/sync',
          requestId: reqId,
        });
        break;
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── ROW 1: CENTRALIZED CONFIG & INTERCEPTORS ───────────────────────── */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Centralized API Configuration */}
        <WidgetCard
          title="Centralized API Configuration & Environments"
          subtitle="Single source of truth in src/config/api.config.ts with multi-environment mapping"
        >
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Target Environment Mapping
              </p>
              <div className="flex flex-wrap gap-2">
                {(['development', 'qa', 'staging', 'production'] as Environment[]).map((env) => (
                  <Button
                    key={env}
                    size="sm"
                    variant={selectedEnv === env ? 'default' : 'outline'}
                    onClick={() => setSelectedEnv(env)}
                    className="capitalize text-xs"
                  >
                    <Globe className="mr-1.5 size-3.5" />
                    {env}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active Base URL:</span>
                <span className="font-mono font-semibold text-primary">
                  {selectedEnv === 'production'
                    ? 'https://api.enterprise.com/v1'
                    : selectedEnv === 'staging'
                    ? 'https://staging-api.enterprise.com/v1'
                    : selectedEnv === 'qa'
                    ? 'https://qa-api.enterprise.internal/v1'
                    : API_CONFIG.baseUrl}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Request Timeout:</span>
                <span className="font-mono">{selectedEnv === 'qa' ? '20,000 ms' : '15,000 ms'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Upload Timeout:</span>
                <span className="font-mono">{selectedEnv === 'qa' ? '120,000 ms' : '60,000 ms'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Retry Policy:</span>
                <span className="font-mono">3 retries on [408, 502, 503, 504]</span>
              </div>
            </div>
          </div>
        </WidgetCard>

        {/* Request Interceptors & Standard Headers */}
        <WidgetCard
          title="Request Interceptors & Standard Headers"
          subtitle="buildStandardHeaders automatically decorates outgoing requests with enterprise context"
        >
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Tenant Context Switcher (X-Tenant-ID)
              </p>
              <div className="flex flex-wrap gap-2">
                {['TENANT-ACME-01', 'TENANT-CYBERDYNE-02', 'TENANT-OMNICORP-03'].map((tid) => (
                  <Button
                    key={tid}
                    size="sm"
                    variant={activeTenantId === tid ? 'default' : 'outline'}
                    onClick={() => setActiveTenantId(tid)}
                    className="text-xs font-mono"
                  >
                    {tid}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-zinc-950 p-3 text-xs text-zinc-100 font-mono overflow-x-auto">
              <p className="text-[10px] text-zinc-400 mb-1.5 uppercase">// Generated Outgoing Headers:</p>
              {Object.entries(liveHeaders).map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="text-emerald-400 font-semibold">{k}:</span>
                  <span className="text-zinc-300 truncate">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </WidgetCard>
      </div>

      {/* ─── ROW 2: PAGINATION, SEARCH & FILTER INTEGRATION ─────────────────── */}
      <WidgetCard
        title="Pagination, Search & Filter URL Serialization"
        subtitle="Standardized query parameter contracts serialized cleanly into API query strings"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Search Query</label>
              <div className="relative mt-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Filter by actor or action..."
                  value={queryParams.search || ''}
                  onChange={(e) =>
                    setQueryParams((p) => ({ ...p, search: e.target.value, page: 1 }))
                  }
                  className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Filter by Status</label>
              <select
                value={(queryParams.filters?.status as string) || ''}
                onChange={(e) =>
                  setQueryParams((p) => ({
                    ...p,
                    filters: { ...p.filters, status: e.target.value || undefined },
                    page: 1,
                  }))
                }
                className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">All Statuses</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Sort Order</label>
              <select
                value={queryParams.sortOrder || 'desc'}
                onChange={(e) =>
                  setQueryParams((p) => ({
                    ...p,
                    sortOrder: e.target.value as 'asc' | 'desc',
                  }))
                }
                className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="desc">Descending (Newest First)</option>
                <option value="asc">Ascending (Oldest First)</option>
              </select>
            </div>

            {/* Page Size */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Page Size</label>
              <select
                value={queryParams.pageSize || 10}
                onChange={(e) =>
                  setQueryParams((p) => ({
                    ...p,
                    pageSize: Number(e.target.value),
                    page: 1,
                  }))
                }
                className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="5">5 per page</option>
                <option value="10">10 per page</option>
                <option value="25">25 per page</option>
              </select>
            </div>
          </div>

          {/* Serialized URL Banner */}
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 font-mono text-xs text-primary flex items-center justify-between">
            <span className="truncate">
              GET /api/v1/audit-logs{serializedQuery || '?page=1&pageSize=10'}
            </span>
            <Badge variant="outline" className="border-primary/40 text-primary shrink-0">
              Contract Verified
            </Badge>
          </div>

          {/* Paginated Results Table */}
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border font-medium text-muted-foreground">
                <tr>
                  <th className="p-2.5">Log ID</th>
                  <th className="p-2.5">Action & Module</th>
                  <th className="p-2.5">Actor</th>
                  <th className="p-2.5">IP Address</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MOCK_AUDIT_LOGS.filter((l) => {
                  if (queryParams.filters?.status && l.status !== queryParams.filters.status) {
                    return false;
                  }
                  if (
                    queryParams.search &&
                    !l.actor.toLowerCase().includes(queryParams.search.toLowerCase()) &&
                    !l.action.toLowerCase().includes(queryParams.search.toLowerCase())
                  ) {
                    return false;
                  }
                  return true;
                }).map((log) => (
                  <tr key={log.id} className="hover:bg-muted/20">
                    <td className="p-2.5 font-mono font-medium">{log.id}</td>
                    <td className="p-2.5">
                      <p className="font-semibold text-foreground">{log.action}</p>
                      <p className="text-[10px] text-muted-foreground">{log.module}</p>
                    </td>
                    <td className="p-2.5 font-mono">{log.actor}</td>
                    <td className="p-2.5 font-mono text-muted-foreground">{log.ipAddress}</td>
                    <td className="p-2.5">
                      <StatusBadge status={log.status === 'success' ? 'active' : log.status === 'warning' ? 'pending' : 'suspended'} size="sm" />
                    </td>
                    <td className="p-2.5 font-mono text-muted-foreground">{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </WidgetCard>

      {/* ─── ROW 3: FILE UPLOAD & CACHE INVALIDATION ─────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Multipart File Upload with Progress */}
        <WidgetCard
          title="File Upload Integration (Multipart & Progress)"
          subtitle="Direct multipart/form-data with live XMLHttpRequest progress tracking"
        >
          <div className="space-y-4">
            <div className="rounded-lg border border-dashed border-border p-4 text-center">
              <FileUp className="mx-auto size-8 text-muted-foreground mb-2" />
              <p className="text-xs font-medium">Standardized File Upload Contract</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Supports direct multipart stream or 2-phase pre-signed URL workflow
              </p>

              <div className="mt-4">
                <Button
                  size="sm"
                  onClick={handleSimulateUpload}
                  disabled={isUploading}
                  className="text-xs"
                >
                  <Send className="mr-1.5 size-3.5" />
                  {isUploading ? 'Uploading (Stream)...' : 'Simulate 2.4MB Upload'}
                </Button>
              </div>
            </div>

            {isUploading && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span>Uploading payload...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <ProgressBar value={uploadProgress} variant="default" size="sm" />
              </div>
            )}

            {uploadedFileResult && (
              <div className="rounded-lg border border-success/30 bg-success/5 p-3 text-xs space-y-1 font-mono">
                <div className="flex items-center gap-1.5 text-success font-semibold">
                  <CheckCircle2 className="size-4" />
                  <span>FileUploadResponse 201 Created</span>
                </div>
                <p className="text-muted-foreground truncate">File ID: {uploadedFileResult.id}</p>
                <p className="text-muted-foreground truncate">URL: {uploadedFileResult.fileUrl}</p>
                <p className="text-muted-foreground">Size: {(uploadedFileResult.fileSize / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            )}
          </div>
        </WidgetCard>

        {/* RTK Query Cache Invalidation Matrix */}
        <WidgetCard
          title="API Caching & Invalidation Matrix"
          subtitle="Granular tags (LIST, Item IDs) ensure deterministic data freshness"
        >
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Mutations dispatching <code>invalidatesTags</code> refresh affected queries instantly without manual refetch calls.
            </p>

            <div className="space-y-2">
              {cacheTags.map((tag) => (
                <div
                  key={`${tag.type}-${tag.id}`}
                  className="flex items-center justify-between rounded-md border border-border p-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Tag className="size-3.5 text-primary" />
                    <span className="font-mono font-medium">
                      {tag.type}:{tag.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={tag.status === 'fresh' ? 'outline' : 'destructive'}
                      className="text-[10px]"
                    >
                      {tag.status.toUpperCase()}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-[10px]"
                      onClick={() => handleInvalidateTag(tag.type, tag.id)}
                    >
                      Invalidate Tag
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </WidgetCard>
      </div>

      {/* ─── ROW 4: ERROR CONTRACT VIEWER ────────────────────────────────────── */}
      <WidgetCard
        title="Standardized API Error Response Contract (ApiErrorResponse)"
        subtitle="Predictable error envelope for 400, 401, 422, and 500 status codes with field validation mapping"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleSimulateError('422')}
              className="text-xs"
            >
              Simulate 422 Validation Error
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleSimulateError('401')}
              className="text-xs"
            >
              Simulate 401 Token Expired
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleSimulateError('400')}
              className="text-xs"
            >
              Simulate 400 Bad Request
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleSimulateError('500')}
              className="text-xs"
            >
              Simulate 500 Server Error
            </Button>
          </div>

          {simulatedError ? (
            <div className="rounded-lg border border-destructive/30 bg-zinc-950 p-4 text-xs font-mono text-zinc-100 overflow-x-auto">
              <div className="flex items-center justify-between text-destructive mb-2 font-bold">
                <span>HTTP Status {simulatedError.statusCode} — {simulatedError.errorCode}</span>
                <span className="text-zinc-500 font-normal">{simulatedError.timestamp}</span>
              </div>
              <pre className="text-zinc-300 leading-relaxed">
                {JSON.stringify(simulatedError, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              Select an error status above to inspect the standardized JSON error contract.
            </div>
          )}
        </div>
      </WidgetCard>
    </div>
  );
}
