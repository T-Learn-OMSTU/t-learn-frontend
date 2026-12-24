import { beforeEach, describe, expect, it } from "vitest";
import { isAuthStateAuthenticated, useAuthStore } from "./authStore";

describe("useAuthStore", () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it("starts unauthenticated after clearSession", () => {
    expect(isAuthStateAuthenticated(useAuthStore.getState())).toBe(false);
  });

  it("sets token session with expiration and authenticates user", () => {
    useAuthStore.getState().setSession("opaque-token", 3600);
    const state = useAuthStore.getState();

    expect(state.accessToken).toBe("opaque-token");
    expect(state.demoSession).toBe(false);
    expect(state.expiresAt).toBeGreaterThan(Date.now());
    expect(isAuthStateAuthenticated(state)).toBe(true);
  });

  it("treats expired token as unauthenticated", () => {
    useAuthStore.getState().setSession("opaque-token", 60);
    const state = useAuthStore.getState();
    const afterExpiry = (state.expiresAt ?? 0) + 1_000;

    expect(isAuthStateAuthenticated(state, afterExpiry)).toBe(false);
  });

  it("clears pendingOtp and session cleanly on clearSession", () => {
    useAuthStore.getState().setPendingOtp({
      email: "user@example.com",
      requestId: "req-1",
      retryAfterAt: Date.now() + 60_000,
      expiresAt: Date.now() + 300_000,
      demoMode: false,
    });
    useAuthStore.getState().setDemoSession();
    expect(isAuthStateAuthenticated(useAuthStore.getState())).toBe(true);

    useAuthStore.getState().clearSession();
    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.expiresAt).toBeNull();
    expect(state.demoSession).toBe(false);
    expect(state.pendingOtp).toBeNull();
  });
});
