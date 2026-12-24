import { ApiError, createApiClient, isApiError, type ApiRequestOptions } from '@t-learn/shared';

export const ADMIN_TOKEN_KEY = 'tlearn-admin-access-token';
export const ADMIN_TOKEN_EXPIRES_AT_KEY = 'tlearn-admin-token-expires-at';

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_TOKEN_EXPIRES_AT_KEY);
}

export const adminApiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || '',
  getToken: () => localStorage.getItem(ADMIN_TOKEN_KEY),
  onUnauthorized: () => {
    clearAdminSession();
    if (window.location.pathname !== '/login') {
      window.location.replace('/login');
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
