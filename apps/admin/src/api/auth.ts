import { createAuthApi, type SendOtpResponse, type VerifyResponse } from "@t-learn/shared";
import { adminApiClient, ADMIN_TOKEN_KEY, clearAdminSession, isAdminApiConfigured } from "./client";

const authApi = createAuthApi(adminApiClient);

export function sendAdminOtp(email: string): Promise<SendOtpResponse> {
  return authApi.sendOtp({ email });
}

export function verifyAdminOtp(requestId: string, code: string): Promise<VerifyResponse> {
  return authApi.verifyOtp({ requestId, code });
}

export async function adminLogout(): Promise<void> {
  try {
    if (isAdminApiConfigured() && localStorage.getItem(ADMIN_TOKEN_KEY)) {
      await authApi.logout();
    }
  } finally {
    clearAdminSession();
  }
}
