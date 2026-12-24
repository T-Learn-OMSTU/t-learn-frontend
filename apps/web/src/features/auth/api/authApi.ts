import { createAuthApi, type SendOtpResponse, type VerifyResponse } from "@t-learn/shared";
import { webQueryClient } from "@/app/queryClient";
import { apiClient, isApiConfigured } from "@/shared/api/client";
import { useAuthStore } from "../store/authStore";

export type SendOtpResult = SendOtpResponse;
export type VerifyOtpResult = VerifyResponse;

const authApi = createAuthApi(apiClient);

export function sendOtp(email: string): Promise<SendOtpResponse> {
  return authApi.sendOtp({ email });
}

export function verifyOtp(requestId: string, code: string): Promise<VerifyResponse> {
  return authApi.verifyOtp({ requestId, code });
}

export async function logout(): Promise<void> {
  try {
    if (isApiConfigured() && useAuthStore.getState().accessToken) {
      await authApi.logout();
    }
  } finally {
    useAuthStore.getState().clearSession();
    webQueryClient.clear();
  }
}
