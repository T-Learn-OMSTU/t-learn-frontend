import { ApiError, createApiClient, isApiError, type ApiRequestOptions } from "@t-learn/shared";
import { adminQueryClient } from "@/app/queryClient";
import { useAdminAuthStore } from "@/features/auth/store/adminAuthStore";

export const adminApiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "",
  getToken: () => useAdminAuthStore.getState().accessToken,
  onUnauthorized: () => {
    useAdminAuthStore.getState().clearSession();
    adminQueryClient.clear();
    if (typeof window !== "undefined" && window.location.pathname !== "/login") {
      window.location.replace("/login");
    }
  },
});

export function isAdminApiConfigured(): boolean {
  return adminApiClient.isConfigured();
}

export function adminApiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  return adminApiClient.request<T>(path, options);
}

export { ApiError, isApiError };
