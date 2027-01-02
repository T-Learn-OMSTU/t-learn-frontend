import type { ApiClient } from "./client";
import { API_ENDPOINTS } from "./paths";
import type { SendOtpRequest, SendOtpResponse, VerifyRequest, VerifyResponse } from "./types";

export interface AuthApi {
  sendOtp(payload: SendOtpRequest): Promise<SendOtpResponse>;
  verifyOtp(payload: VerifyRequest): Promise<VerifyResponse>;
  logout(): Promise<void>;
}

export function createAuthApi(client: ApiClient): AuthApi {
  return {
    sendOtp: (payload) =>
      client.post<SendOtpResponse>(API_ENDPOINTS.auth.sendOtp, payload, { skipAuth: true }),
    verifyOtp: (payload) =>
      client.post<VerifyResponse>(API_ENDPOINTS.auth.verifyOtp, payload, { skipAuth: true }),
    logout: () => client.post<void>(API_ENDPOINTS.auth.logout, undefined, { responseType: "void" }),
  };
}
