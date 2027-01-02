import {
  ApiError,
  createApiClient,
  createTokenStore,
  isApiError,
  type ApiRequestOptions,
} from "@t-learn/shared";

export const WEB_TOKEN_KEY = "tlearn-access-token";
export const WEB_TOKEN_EXPIRES_AT_KEY = "tlearn-token-expires-at";
export const WEB_DEMO_SESSION_KEY = "tlearn-demo-session";

const webTokenStore = createTokenStore({
  tokenKey: WEB_TOKEN_KEY,
  expiresAtKey: WEB_TOKEN_EXPIRES_AT_KEY,
});

export function clearWebToken() {
  webTokenStore.clear();
}

export function clearWebSession() {
  clearWebToken();
  localStorage.removeItem(WEB_DEMO_SESSION_KEY);
}

export function setWebSession(accessToken: string, expiresInSeconds: number) {
  webTokenStore.setToken(accessToken, expiresInSeconds);
}

export function getWebToken(now = Date.now()): string | null {
  return webTokenStore.getToken(now);
}

export function resetWebTokenCache() {
  webTokenStore.invalidateCache();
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
