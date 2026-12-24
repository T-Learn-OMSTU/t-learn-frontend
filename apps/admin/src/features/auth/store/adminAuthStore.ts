import type { UserRole } from "@t-learn/shared";
import { create } from "zustand";

const ADMIN_TOKEN_KEY = "tlearn-admin-access-token";
const ADMIN_TOKEN_EXPIRES_AT_KEY = "tlearn-admin-token-expires-at";
const ADMIN_ROLE_KEY = "tlearn-admin-role";

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readStoredRole(storage: Storage | null): UserRole | null {
  const value = storage?.getItem(ADMIN_ROLE_KEY);
  if (value === "USER" || value === "MODERATOR" || value === "ADMIN") {
    return value;
  }
  return null;
}

function readStoredExpiresAt(storage: Storage | null): number | null {
  const raw = storage?.getItem(ADMIN_TOKEN_EXPIRES_AT_KEY);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function getInitialAdminAuthSnapshot() {
  const local = getLocalStorage();
  return {
    accessToken: local?.getItem(ADMIN_TOKEN_KEY) ?? null,
    expiresAt: readStoredExpiresAt(local),
    role: readStoredRole(local),
  };
}

export interface AdminAuthState {
  accessToken: string | null;
  expiresAt: number | null;
  role: UserRole | null;
  setSession: (accessToken: string, expiresInSeconds: number, role?: UserRole | null) => void;
  setRole: (role: UserRole | null) => void;
  clearSession: () => void;
}

export function isAdminAuthenticated(
  state: Pick<AdminAuthState, "accessToken" | "expiresAt">,
  now = Date.now(),
): boolean {
  if (!state.accessToken) return false;
  return state.expiresAt === null || now < state.expiresAt;
}

export function hasAdminPanelRole(role: UserRole | null): boolean {
  return role === "MODERATOR" || role === "ADMIN";
}

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  ...getInitialAdminAuthSnapshot(),

  setSession: (accessToken, expiresInSeconds, role = null) => {
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    const local = getLocalStorage();
    local?.setItem(ADMIN_TOKEN_KEY, accessToken);
    local?.setItem(ADMIN_TOKEN_EXPIRES_AT_KEY, String(expiresAt));
    if (role) {
      local?.setItem(ADMIN_ROLE_KEY, role);
    } else {
      local?.removeItem(ADMIN_ROLE_KEY);
    }
    set({ accessToken, expiresAt, role });
  },

  setRole: (role) => {
    const local = getLocalStorage();
    if (role) {
      local?.setItem(ADMIN_ROLE_KEY, role);
    } else {
      local?.removeItem(ADMIN_ROLE_KEY);
    }
    set({ role });
  },

  clearSession: () => {
    const local = getLocalStorage();
    local?.removeItem(ADMIN_TOKEN_KEY);
    local?.removeItem(ADMIN_TOKEN_EXPIRES_AT_KEY);
    local?.removeItem(ADMIN_ROLE_KEY);
    set({ accessToken: null, expiresAt: null, role: null });
  },
}));
