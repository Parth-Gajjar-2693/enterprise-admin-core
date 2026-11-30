/**
 * Standardized API Response Envelopes & Types.
 * All backend services adhering to Enterprise Admin Core follow this contract.
 */

// ─── 1. Generic Response Envelope ─────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

// ─── 2. Server-side Pagination Contract ───────────────────────────────────────

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
  message?: string;
  timestamp: string;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// ─── 3. Search, Sort & Filtering Contract ─────────────────────────────────────

export type SortDirection = 'asc' | 'desc';

export interface SortParams {
  sortBy?: string;
  sortOrder?: SortDirection;
}

export interface FilterParams {
  [key: string]: string | number | boolean | (string | number)[] | undefined;
}

export interface QueryParams extends PaginationParams, SortParams {
  search?: string;
  filters?: FilterParams;
  includes?: string[];
}

// ─── 4. Standard Error Response Contract ──────────────────────────────────────

export interface ApiFieldError {
  field: string;
  message: string;
  code?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  statusCode: number;
  errorCode?: string;
  errors?: ApiFieldError[];
  timestamp: string;
  path?: string;
  requestId?: string;
}

// ─── 5. File Upload Contract ──────────────────────────────────────────────────

export interface FileUploadResponse {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
}

export interface PresignedUrlRequest {
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  downloadUrl: string;
  expiresIn: number;
}

export interface UploadProgressEvent {
  loaded: number;
  total: number;
  percentage: number;
}
