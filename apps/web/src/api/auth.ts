import { apiRequest, isApiConfigured } from "./client";

export type SendOtpResult = { requestId: string; expiresIn: number; retryAfter: number };
export type VerifyOtpResult = { accessToken: string; tokenType: "Bearer"; expiresIn: number };

export async function sendOtp(email: string): Promise<SendOtpResult> {
  return apiRequest<SendOtpResult>("/api/v1/auth/send", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyOtp(requestId: string, code: string): Promise<VerifyOtpResult> {
  return apiRequest<VerifyOtpResult>("/api/v1/auth/verify", {
    method: "POST",
    body: JSON.stringify({ requestId, code }),
  });
}

export async function logout() {
  if (isApiConfigured() && localStorage.getItem("tlearn-access-token")) {
    await apiRequest<void>("/api/v1/auth/logout", { method: "POST" });
  }
  localStorage.removeItem("tlearn-access-token");
}
