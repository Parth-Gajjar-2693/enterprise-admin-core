import { baseApi, invalidatesList, providesList } from '../baseApi';
import type {
  FileUploadResponse,
  PresignedUrlRequest,
  PresignedUrlResponse,
  ApiResponse,
  UploadProgressEvent,
} from '@/types/api.types';
import { API_CONFIG } from '@/config/api.config';
import { tokenManager } from '../tokenManager';

export interface FileItem {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  uploadedAt: string;
}

export const uploadApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ─── Query Uploaded Files ─────────────────────────────────────────────────
    getFiles: builder.query<FileItem[], void>({
      query: () => '/files',
      transformResponse: (response: ApiResponse<FileItem[]> | FileItem[]) => {
        return Array.isArray(response) ? response : response.data || [];
      },
      providesTags: (result) => providesList(result, 'File'),
    }),

    // ─── Direct Multipart Form-Data Upload Mutation ───────────────────────────
    uploadFile: builder.mutation<FileUploadResponse, { file: File; folder?: string }>({
      query: ({ file, folder = 'documents' }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        return {
          url: API_CONFIG.endpoints.files.upload,
          method: 'POST',
          body: formData,
          // Let browser set multipart/form-data boundary automatically
        };
      },
      invalidatesTags: invalidatesList('File'),
    }),

    // ─── Cloud Pre-signed URL Flow ────────────────────────────────────────────
    getPresignedUrl: builder.mutation<PresignedUrlResponse, PresignedUrlRequest>({
      query: (body) => ({
        url: API_CONFIG.endpoints.files.presign,
        method: 'POST',
        body,
      }),
    }),
  }),
});

/**
 * Standalone Client Utility with Progress Tracking via XMLHttpRequest.
 * Useful when client-side upload % progress bars are required.
 */
export function uploadFileWithProgress(
  file: File,
  folder = 'documents',
  onProgress?: (event: UploadProgressEvent) => void
): Promise<FileUploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.files.upload}`;

    xhr.open('POST', url);

    // Attach headers
    const token = tokenManager.getAccessToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    const tenantId = tokenManager.getActiveTenantId();
    if (tenantId) {
      xhr.setRequestHeader('X-Tenant-ID', tenantId);
    }
    xhr.setRequestHeader('Accept', 'application/json');

    // Progress event
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress({
          loaded: e.loaded,
          total: e.total,
          percentage: Math.round((e.loaded / e.total) * 100),
        });
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res = JSON.parse(xhr.responseText);
          resolve(res.data || res);
        } catch {
          resolve({
            id: `file_${Date.now()}`,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
            fileUrl: URL.createObjectURL(file),
            uploadedAt: new Date().toISOString(),
          });
        }
      } else {
        reject(new Error(`Upload failed with HTTP status ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during file upload.'));

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    xhr.send(formData);
  });
}

export const {
  useGetFilesQuery,
  useUploadFileMutation,
  useGetPresignedUrlMutation,
} = uploadApi;
