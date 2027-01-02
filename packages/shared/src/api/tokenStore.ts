export interface TokenStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface TokenStoreConfig {
  tokenKey: string;
  expiresAtKey: string;
  storage?: TokenStorage | (() => TokenStorage | null);
}

export interface TokenStore {
  getToken(now?: number): string | null;
  setToken(accessToken: string, expiresInSeconds: number, now?: number): void;
  clear(): void;
  invalidateCache(): void;
}

function defaultStorageResolver(): TokenStorage | null {
  return typeof globalThis.localStorage !== "undefined" ? globalThis.localStorage : null;
}

export function createTokenStore(config: TokenStoreConfig): TokenStore {
  const resolveStorage =
    typeof config.storage === "function"
      ? config.storage
      : config.storage
        ? () => config.storage as TokenStorage
        : defaultStorageResolver;

  let hydrated = false;
  let cachedToken: string | null = null;
  let cachedExpiresAt: number | null = null;

  function hydrate() {
    if (hydrated) return;
    hydrated = true;

    const storage = resolveStorage();
    if (!storage) {
      cachedToken = null;
      cachedExpiresAt = null;
      return;
    }

    cachedToken = storage.getItem(config.tokenKey);
    if (!cachedToken) {
      cachedExpiresAt = null;
      return;
    }

    const expiresAtRaw = storage.getItem(config.expiresAtKey);
    cachedExpiresAt = expiresAtRaw === null ? null : Number(expiresAtRaw);
  }

  function clear() {
    const storage = resolveStorage();
    storage?.removeItem(config.tokenKey);
    storage?.removeItem(config.expiresAtKey);
    cachedToken = null;
    cachedExpiresAt = null;
    hydrated = true;
  }

  function setToken(accessToken: string, expiresInSeconds: number, now = Date.now()) {
    const expiresAt = now + expiresInSeconds * 1000;
    const storage = resolveStorage();
    storage?.setItem(config.tokenKey, accessToken);
    storage?.setItem(config.expiresAtKey, String(expiresAt));
    cachedToken = accessToken;
    cachedExpiresAt = expiresAt;
    hydrated = true;
  }

  function getToken(now = Date.now()): string | null {
    hydrate();
    if (!cachedToken) return null;

    if (cachedExpiresAt !== null && (!Number.isFinite(cachedExpiresAt) || now >= cachedExpiresAt)) {
      clear();
      return null;
    }

    return cachedToken;
  }

  function invalidateCache() {
    hydrated = false;
    cachedToken = null;
    cachedExpiresAt = null;
  }

  return {
    getToken,
    setToken,
    clear,
    invalidateCache,
  };
}
