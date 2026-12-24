import type { ApiClient } from './client';
import type { SendOtpRequest, SendOtpResponse, VerifyRequest, VerifyResponse } from './types';

export interface AuthApi {
  sendOtp(payload: SendOtpRequest): Promise<SendOtpResponse>;
  verifyOtp(payload: VerifyRequest): Promise<VerifyResponse>;
  logout(): Promise<void>;
}

export function createAuthApi(client: ApiClient): AuthApi {
  return {
    sendOtp: (payload) =>
      client.post<SendOtpResponse>('/api/v1/auth/send', payload, { skipAuth: true }),
    verifyOtp: (payload) =>
      client.post<VerifyResponse>('/api/v1/auth/verify', payload, { skipAuth: true }),
    logout: () =>
      client.post<void>('/api/v1/auth/logout', undefined, { responseType: 'void' }),
  };
}
