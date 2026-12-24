import { create } from "zustand";

const TOKEN_KEY = "tlearn-access-token";
const TOKEN_EXPIRES_AT_KEY = "tlearn-token-expires-at";
const DEMO_SESSION_KEY = "tlearn-demo-session";
const PENDING_OTP_KEY = "tlearn-pending-otp";

const LEGACY_SESSION_KEYS = [
  "tlearn-email",
  "tlearn-otp-request-id",
  "tlearn-otp-retry-after",
  "tlearn-otp-expires-in",
  "tlearn-demo-mode",
] as const;

export type PendingOtpState = {
  email: string;
  requestId: string | null;
  retryAfterAt: number | null;
  expiresAt: number | null;
  demoMode: boolean;
};

type StorageKind = "local" | "session";

function getStorage(kind: StorageKind): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function readStoredNumber(storage: Storage | null, key: string): number | null {
  const raw = storage?.getItem(key);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function readPendingOtp(): PendingOtpState | null {
  const storage = getStorage("session");
  if (!storage) return null;

  const raw = storage.getItem(PENDING_OTP_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PendingOtpState>;
    if (typeof parsed.email !== "string" || !parsed.email) return null;
    return {
      email: parsed.email,
      requestId: typeof parsed.requestId === "string" ? parsed.requestId : null,
      retryAfterAt: typeof parsed.retryAfterAt === "number" ? parsed.retryAfterAt : null,
      expiresAt: typeof parsed.expiresAt === "number" ? parsed.expiresAt : null,
      demoMode: Boolean(parsed.demoMode),
    };
  } catch {
    return null;
  }
}

function getInitialAuthSnapshot() {
  const local = getStorage("local");
  return {
    accessToken: local?.getItem(TOKEN_KEY) ?? null,
    expiresAt: readStoredNumber(local, TOKEN_EXPIRES_AT_KEY),
    demoSession: local?.getItem(DEMO_SESSION_KEY) === "true",
    pendingOtp: readPendingOtp(),
  };
}

export interface AuthState {
  accessToken: string | null;
  expiresAt: number | null;
  demoSession: boolean;
  pendingOtp: PendingOtpState | null;
  setSession: (accessToken: string, expiresInSeconds: number) => void;
  setDemoSession: () => void;
  setPendingOtp: (pendingOtp: PendingOtpState) => void;
  clearPendingOtp: () => void;
  clearSession: () => void;
}

export function isAuthStateAuthenticated(
  state: Pick<AuthState, "accessToken" | "expiresAt" | "demoSession">,
  now = Date.now(),
): boolean {
  if (state.demoSession) return true;
  if (!state.accessToken) return false;
  return state.expiresAt === null || now < state.expiresAt;
}

export const useAuthStore = create<AuthState>((set) => ({
  ...getInitialAuthSnapshot(),

  setSession: (accessToken, expiresInSeconds) => {
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    const local = getStorage("local");
    local?.setItem(TOKEN_KEY, accessToken);
    local?.setItem(TOKEN_EXPIRES_AT_KEY, String(expiresAt));
    local?.removeItem(DEMO_SESSION_KEY);
    getStorage("session")?.removeItem(PENDING_OTP_KEY);
    set({ accessToken, expiresAt, demoSession: false, pendingOtp: null });
  },

  setDemoSession: () => {
    const local = getStorage("local");
    local?.setItem(DEMO_SESSION_KEY, "true");
    local?.removeItem(TOKEN_KEY);
    local?.removeItem(TOKEN_EXPIRES_AT_KEY);
    getStorage("session")?.removeItem(PENDING_OTP_KEY);
    set({ accessToken: null, expiresAt: null, demoSession: true, pendingOtp: null });
  },

  setPendingOtp: (pendingOtp) => {
    getStorage("session")?.setItem(PENDING_OTP_KEY, JSON.stringify(pendingOtp));
    set({ pendingOtp });
  },

  clearPendingOtp: () => {
    const session = getStorage("session");
    session?.removeItem(PENDING_OTP_KEY);
    for (const key of LEGACY_SESSION_KEYS) {
      session?.removeItem(key);
    }
    set({ pendingOtp: null });
  },

  clearSession: () => {
    const local = getStorage("local");
    local?.removeItem(TOKEN_KEY);
    local?.removeItem(TOKEN_EXPIRES_AT_KEY);
    local?.removeItem(DEMO_SESSION_KEY);

    const session = getStorage("session");
    session?.removeItem(PENDING_OTP_KEY);
    for (const key of LEGACY_SESSION_KEYS) {
      session?.removeItem(key);
    }

    set({ accessToken: null, expiresAt: null, demoSession: false, pendingOtp: null });
  },
}));
