import { describe, expect, it, vi } from "vitest";
import { createTokenStore, type TokenStorage } from "./tokenStore";

function createSpyStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  const storage: TokenStorage = {
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      data.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      data.delete(key);
    }),
  };
  return { storage, data };
}

describe("createTokenStore", () => {
  it("hydrates from storage once and serves subsequent reads from memory cache", () => {
    const { storage } = createSpyStorage({
      "access-token": "cached-token",
      "expires-at": String(2_000_000),
    });

    const store = createTokenStore({
      tokenKey: "access-token",
      expiresAtKey: "expires-at",
      storage,
    });

    expect(store.getToken(1_000_000)).toBe("cached-token");
    expect(store.getToken(1_500_000)).toBe("cached-token");
    expect(store.getToken(1_999_999)).toBe("cached-token");

    expect(storage.getItem).toHaveBeenCalledTimes(2);
  });

  it("updates storage and memory cache on setToken without re-reading storage", () => {
    const { storage } = createSpyStorage();
    const store = createTokenStore({
      tokenKey: "access-token",
      expiresAtKey: "expires-at",
      storage,
    });

    store.setToken("fresh-token", 120, 1_000_000);

    expect(store.getToken(1_050_000)).toBe("fresh-token");
    expect(storage.setItem).toHaveBeenCalledWith("access-token", "fresh-token");
    expect(storage.setItem).toHaveBeenCalledWith("expires-at", String(1_120_000));
    expect(storage.getItem).not.toHaveBeenCalled();
  });

  it("clears both memory cache and storage when token expires", () => {
    const { storage, data } = createSpyStorage();
    const store = createTokenStore({
      tokenKey: "access-token",
      expiresAtKey: "expires-at",
      storage,
    });

    store.setToken("expiring-token", 30, 1_000_000);

    expect(store.getToken(1_030_000)).toBeNull();
    expect(data.has("access-token")).toBe(false);
    expect(data.has("expires-at")).toBe(false);
    expect(store.getToken(1_000_000)).toBeNull();
  });

  it("clears memory cache and storage on clear() and reloads after invalidateCache()", () => {
    const { storage, data } = createSpyStorage({
      "access-token": "initial-token",
      "expires-at": String(2_000_000),
    });
    const store = createTokenStore({
      tokenKey: "access-token",
      expiresAtKey: "expires-at",
      storage,
    });

    expect(store.getToken(1_000_000)).toBe("initial-token");
    store.clear();
    expect(store.getToken(1_000_000)).toBeNull();
    expect(data.size).toBe(0);

    data.set("access-token", "reloaded-token");
    data.set("expires-at", String(3_000_000));
    expect(store.getToken(1_000_000)).toBeNull();

    store.invalidateCache();
    expect(store.getToken(1_000_000)).toBe("reloaded-token");
  });
});
