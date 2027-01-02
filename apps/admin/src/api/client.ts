import {
  ApiError,
  createApiClient,
  createTokenStore,
  isApiError,
  type ApiRequestOptions,
} from "@t-learn/shared";

export const ADMIN_TOKEN_KEY = "tlearn-admin-access-token";
export const ADMIN_TOKEN_EXPIRES_AT_KEY = "tlearn-admin-token-expires-at";

const adminTokenStore = createTokenStore({
  tokenKey: ADMIN_TOKEN_KEY,
  expiresAtKey: ADMIN_TOKEN_EXPIRES_AT_KEY,
});

export function clearAdminSession() {
  adminTokenStore.clear();
}

export function setAdminSession(accessToken: string, expiresInSeconds: number) {
  adminTokenStore.setToken(accessToken, expiresInSeconds);
}

export function getAdminToken(now = Date.now()): string | null {
  return adminTokenStore.getToken(now);
}

export function resetAdminTokenCache() {
  adminTokenStore.invalidateCache();
}

export const adminApiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "",
  getToken: () => getAdminToken(),
  onUnauthorized: () => {
    clearAdminSession();
    if (window.location.pathname !== "/login") {
      window.location.replace("/login");
    }
  },
});

export function isAdminApiConfigured() {
  return adminApiClient.isConfigured();
}

export function adminApiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  return adminApiClient.request<T>(path, options);
}

export { ApiError, isApiError };
