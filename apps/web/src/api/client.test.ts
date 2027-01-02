import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearWebSession,
  getWebToken,
  setWebSession,
  WEB_DEMO_SESSION_KEY,
  WEB_TOKEN_EXPIRES_AT_KEY,
  WEB_TOKEN_KEY,
} from "./client";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

describe("web token session helpers", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns token while it is not expired", () => {
    const now = 1_000_000;
    vi.spyOn(Date, "now").mockReturnValue(now);

    setWebSession("valid-token", 60);

    expect(getWebToken(now + 30_000)).toBe("valid-token");
    vi.restoreAllMocks();
  });

  it("returns null and clears storage when token is expired", () => {
    const now = 1_000_000;
    vi.spyOn(Date, "now").mockReturnValue(now);

    setWebSession("expired-token", 60);

    expect(getWebToken(now + 60_000)).toBeNull();
    expect(localStorage.getItem(WEB_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(WEB_TOKEN_EXPIRES_AT_KEY)).toBeNull();
    vi.restoreAllMocks();
  });

  it("returns null and clears storage when expiresAt value is invalid", () => {
    localStorage.setItem(WEB_TOKEN_KEY, "token-with-bad-expiry");
    localStorage.setItem(WEB_TOKEN_EXPIRES_AT_KEY, "not-a-number");

    expect(getWebToken()).toBeNull();
    expect(localStorage.getItem(WEB_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(WEB_TOKEN_EXPIRES_AT_KEY)).toBeNull();
  });

  it("clears token, expiry, and demo flag on clearWebSession", () => {
    setWebSession("active-token", 60);
    localStorage.setItem(WEB_DEMO_SESSION_KEY, "true");

    clearWebSession();

    expect(localStorage.getItem(WEB_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(WEB_TOKEN_EXPIRES_AT_KEY)).toBeNull();
    expect(localStorage.getItem(WEB_DEMO_SESSION_KEY)).toBeNull();
  });
});
