import { beforeEach, describe, expect, it } from "vitest";
import { hasAdminPanelRole, isAdminAuthenticated, useAdminAuthStore } from "./adminAuthStore";

describe("useAdminAuthStore", () => {
  beforeEach(() => {
    useAdminAuthStore.getState().clearSession();
  });

  it("manages session and role access checks", () => {
    useAdminAuthStore.getState().setSession("admin-token", 3600, "MODERATOR");
    const state = useAdminAuthStore.getState();

    expect(isAdminAuthenticated(state)).toBe(true);
    expect(hasAdminPanelRole(state.role)).toBe(true);

    useAdminAuthStore.getState().setRole("USER");
    expect(hasAdminPanelRole(useAdminAuthStore.getState().role)).toBe(false);

    useAdminAuthStore.getState().clearSession();
    expect(isAdminAuthenticated(useAdminAuthStore.getState())).toBe(false);
    expect(useAdminAuthStore.getState().role).toBeNull();
  });
});
