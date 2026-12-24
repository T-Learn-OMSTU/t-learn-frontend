import { ApiError, createApiClient, isApiError, type ApiRequestOptions } from "@t-learn/shared";
import { webQueryClient } from "@/app/queryClient";
import { useAuthStore } from "@/features/auth/store/authStore";

export const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL || "",
  getToken: () => useAuthStore.getState().accessToken,
  onUnauthorized: () => {
    useAuthStore.getState().clearSession();
    webQueryClient.clear();
    if (
      typeof window !== "undefined" &&
      window.location.pathname !== "/login" &&
      window.location.pathname !== "/verify"
    ) {
      window.location.replace("/login");
    }
  },
});

export function isApiConfigured(): boolean {
  return apiClient.isConfigured();
}

export function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  return apiClient.request<T>(path, options);
}

export { ApiError, isApiError };
