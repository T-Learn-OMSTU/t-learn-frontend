import { createAuthApi, type SendOtpResponse, type VerifyResponse } from "@t-learn/shared";
import { apiClient, clearWebSession, isApiConfigured, WEB_TOKEN_KEY } from "./client";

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
    if (isApiConfigured() && localStorage.getItem(WEB_TOKEN_KEY)) {
      await authApi.logout();
    }
  } finally {
    clearWebSession();
  }
}
