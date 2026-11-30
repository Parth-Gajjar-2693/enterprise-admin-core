# Enterprise API Integration Standards

This document establishes the architecture, conventions, and contracts for all backend API integrations across Enterprise Admin Core applications (CMS, ERP, CRM, HRMS).

---

## 1. Centralized Configuration & Environment Mapping

API endpoints and connection settings are defined centrally in `src/config/api.config.ts`.
Direct hardcoded URLs in components or services are strictly prohibited.

| Environment | Base URL | Timeout | Description |
|---|---|---|---|
| **Development** | `https://dev-api.enterprise.local/v1` | 15s | Local / Docker development |
| **QA** | `https://qa-api.enterprise.internal/v1` | 20s | Automated test & QA environment |
| **Staging** | `https://staging-api.enterprise.com/v1` | 15s | Pre-production testing |
| **Production** | `https://api.enterprise.com/v1` | 10s | Live production cluster |

---

## 2. Request Interceptors & Headers Matrix

Every outgoing request is intercepted by `buildStandardHeaders` to append the enterprise headers:

| Header | Format | Purpose |
|---|---|---|
| `Authorization` | `Bearer <JWT>` | User identity and access token |
| `X-Tenant-ID` | `string` (UUID / Slug) | Multi-tenancy database/data isolation |
| `X-Request-ID` | `req_<timestamp>_<random>` | End-to-end distributed tracing across microservices |
| `X-Client-Version` | `1.0.0` | Client version for compatibility and deprecation warnings |
| `Accept` | `application/json` | Enforces standard JSON payloads |

---

## 3. Response Envelopes & Types

All endpoints return a uniform response envelope defined in `src/types/api.types.ts`:

### 3.1 Single Entity Response (`ApiResponse<T>`)
```json
{
  "success": true,
  "data": { ... },
  "message": "Resource retrieved successfully",
  "timestamp": "2026-11-30T10:00:00.000Z",
  "meta": { ... }
}
```

### 3.2 Paginated Collection Response (`PaginatedResponse<T>`)
```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "page": 1,
    "pageSize": 10,
    "total": 142,
    "totalPages": 15,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-11-30T10:00:00.000Z"
}
```

### 3.3 Error Response Contract (`ApiErrorResponse`)
```json
{
  "success": false,
  "message": "Validation failed for 2 fields.",
  "statusCode": 422,
  "errorCode": "VALIDATION_ERROR",
  "errors": [
    { "field": "email", "message": "Email is already taken" },
    { "field": "password", "message": "Password must be at least 8 characters" }
  ],
  "timestamp": "2026-11-30T10:00:00.000Z",
  "path": "/v1/users",
  "requestId": "req_1732960000000_abc123"
}
```

---

## 4. Query Parameters Standard (Pagination, Search & Filter)

Query parameters follow strict naming standards serialized automatically by `serializeQueryParams`:

```
GET /v1/audit-logs?page=1&pageSize=10&search=security&sortBy=timestamp&sortOrder=desc&filter[status]=error
```

- **Pagination**: `page` (1-indexed), `pageSize` (default 10, max 100).
- **Search**: `search=<keyword>` (case-insensitive substring/fulltext search).
- **Sorting**: `sortBy=<fieldName>` & `sortOrder=asc|desc`.
- **Filtering**: `filter[<field>]=<value>` or `filter[<field>][]=<val1>&filter[<field>][]=<val2>`.
- **Relations**: `includes=department,company`.

---

## 5. Token Handling & Re-authentication Mutex

- Tokens are stored securely using `tokenManager.ts` (localStorage for Remember Me, sessionStorage otherwise).
- When a `401 Unauthorized` is encountered, `baseQueryWithReauth` intercepts the failure.
- A **concurrency mutex** ensures that if multiple requests receive a 401 simultaneously, only **one single refresh request** is dispatched to `/auth/refresh`. Other queries wait on that single promise before retrying.

---

## 6. RTK Query Caching & Tag Invalidation Rules

Cache tags are managed via utility functions:
- `providesList(data, 'User')`: Tags individual items + the `'LIST'` collection tag.
- `invalidatesList('User')`: Purges cached list queries when a new user is created.
- `invalidatesItem('User', id)`: Refreshes specific entity queries + list queries when an entity is updated or deleted.
- Cache duration defaults to **60 seconds** (`keepUnusedDataFor: 60`), with `refetchOnReconnect: true`.

---

## 7. File Upload Standards

File uploads support two patterns:
1. **Direct Multipart Form-Data**: Sent via `uploadFile` mutation with auto-generated boundary headers.
2. **Tracked Uploads**: Using `uploadFileWithProgress` providing a percentage progress callback (`0% - 100%`) for UI progress bars.
3. **Cloud Pre-Signed URLs**: Two-phase flow:
   - Call `/files/presign` with `{ fileName, fileSize, mimeType }`.
   - Direct PUT request from browser to S3/GCS/Cloudflare R2 without passing heavy blobs through the application server.
