import { ApiError, createApiClient, isApiError, type ApiRequestOptions } from "@t-learn/shared";

export const WEB_TOKEN_KEY = "tlearn-access-token";
export const WEB_TOKEN_EXPIRES_AT_KEY = "tlearn-token-expires-at";
export const WEB_DEMO_SESSION_KEY = "tlearn-demo-session";

export function clearWebSession() {
  localStorage.removeItem(WEB_TOKEN_KEY);
  localStorage.removeItem(WEB_TOKEN_EXPIRES_AT_KEY);
  localStorage.removeItem(WEB_DEMO_SESSION_KEY);
}

export const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "",
  getToken: () => localStorage.getItem(WEB_TOKEN_KEY),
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
