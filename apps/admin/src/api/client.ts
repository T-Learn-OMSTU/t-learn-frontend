import { ApiError, createApiClient, isApiError, type ApiRequestOptions } from "@t-learn/shared";

export const ADMIN_TOKEN_KEY = "tlearn-admin-access-token";
export const ADMIN_TOKEN_EXPIRES_AT_KEY = "tlearn-admin-token-expires-at";

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_TOKEN_EXPIRES_AT_KEY);
}

export function setAdminSession(accessToken: string, expiresInSeconds: number) {
  localStorage.setItem(ADMIN_TOKEN_KEY, accessToken);
  localStorage.setItem(ADMIN_TOKEN_EXPIRES_AT_KEY, String(Date.now() + expiresInSeconds * 1000));
}

export function getAdminToken(now = Date.now()): string | null {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return null;

  const expiresAtRaw = localStorage.getItem(ADMIN_TOKEN_EXPIRES_AT_KEY);
  if (expiresAtRaw !== null) {
    const expiresAt = Number(expiresAtRaw);
    if (!Number.isFinite(expiresAt) || now >= expiresAt) {
      clearAdminSession();
      return null;
    }
  }

  return token;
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
