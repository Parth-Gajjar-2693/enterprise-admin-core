const ACCESS_TOKEN_KEY = 'eac_access_token';
const REFRESH_TOKEN_KEY = 'eac_refresh_token';
const TENANT_ID_KEY = 'eac_tenant_id';

class TokenManager {
  private refreshPromise: Promise<string | null> | null = null;

  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY) || sessionStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY) || sessionStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getActiveTenantId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TENANT_ID_KEY) || 'TENANT-DEFAULT';
  }

  setTokens(accessToken: string, refreshToken?: string, rememberMe = true): void {
    if (typeof window === 'undefined') return;
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  }

  setActiveTenantId(tenantId: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TENANT_ID_KEY, tenantId);
  }

  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  /**
   * Thread-safe / Concurrency-safe Token Refresh Mutex.
   * Ensures only one active refresh HTTP request runs even if multiple endpoints trigger 401 simultaneously.
   */
  async acquireTokenRefresh(
    refreshFn: (refreshToken: string) => Promise<{ accessToken: string; refreshToken?: string }>
  ): Promise<string | null> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      this.clearTokens();
      return null;
    }

    this.refreshPromise = (async () => {
      try {
        const { accessToken, refreshToken: newRefreshToken } = await refreshFn(refreshToken);
        this.setTokens(accessToken, newRefreshToken);
        return accessToken;
      } catch (error) {
        this.clearTokens();
        throw error;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }
}

export const tokenManager = new TokenManager();
