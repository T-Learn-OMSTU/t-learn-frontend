import { ApiError, createApiClient, isApiError, type ApiRequestOptions } from "@t-learn/shared";

export const WEB_TOKEN_KEY = "tlearn-access-token";
export const WEB_TOKEN_EXPIRES_AT_KEY = "tlearn-token-expires-at";
export const WEB_DEMO_SESSION_KEY = "tlearn-demo-session";

export function clearWebToken() {
  localStorage.removeItem(WEB_TOKEN_KEY);
  localStorage.removeItem(WEB_TOKEN_EXPIRES_AT_KEY);
}

export function clearWebSession() {
  clearWebToken();
  localStorage.removeItem(WEB_DEMO_SESSION_KEY);
}

export function setWebSession(accessToken: string, expiresInSeconds: number) {
  localStorage.setItem(WEB_TOKEN_KEY, accessToken);
  localStorage.setItem(WEB_TOKEN_EXPIRES_AT_KEY, String(Date.now() + expiresInSeconds * 1000));
}

export function getWebToken(now = Date.now()): string | null {
  const token = localStorage.getItem(WEB_TOKEN_KEY);
  if (!token) return null;

  const expiresAtRaw = localStorage.getItem(WEB_TOKEN_EXPIRES_AT_KEY);
  if (expiresAtRaw !== null) {
    const expiresAt = Number(expiresAtRaw);
    if (!Number.isFinite(expiresAt) || now >= expiresAt) {
      clearWebToken();
      return null;
    }
  }

  return token;
}

export const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "",
  getToken: () => getWebToken(),
  onUnauthorized: () => {
    clearWebSession();
    if (window.location.pathname !== "/login" && window.location.pathname !== "/verify") {
      window.location.replace("/login");
    }
  },
});

export function isApiConfigured() {
  return apiClient.isConfigured();
}

export function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  return apiClient.request<T>(path, options);
}

export { ApiError, isApiError };
