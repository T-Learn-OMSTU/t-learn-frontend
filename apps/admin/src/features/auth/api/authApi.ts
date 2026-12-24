import { createAuthApi, type SendOtpResponse, type VerifyResponse } from "@t-learn/shared";
import { adminQueryClient } from "@/app/queryClient";
import { adminApiClient, isAdminApiConfigured } from "@/shared/api/client";
import { useAdminAuthStore } from "../store/adminAuthStore";

const authApi = createAuthApi(adminApiClient);

export function sendAdminOtp(email: string): Promise<SendOtpResponse> {
  return authApi.sendOtp({ email });
}

export function verifyAdminOtp(requestId: string, code: string): Promise<VerifyResponse> {
  return authApi.verifyOtp({ requestId, code });
}

export async function adminLogout(): Promise<void> {
  try {
    if (isAdminApiConfigured() && useAdminAuthStore.getState().accessToken) {
      await authApi.logout();
    }
  } finally {
    useAdminAuthStore.getState().clearSession();
    adminQueryClient.clear();
  }
}
