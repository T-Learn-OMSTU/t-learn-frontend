const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function isApiConfigured() {
  return API_URL.length > 0;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL)
    throw new Error("Не задан адрес Backend. Укажите VITE_API_URL в apps/web/.env.local");

  const token = localStorage.getItem("tlearn-access-token");
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => null)) as {
    message?: string;
    code?: string;
  } | null;
  if (!response.ok) {
    throw new Error(body?.message || `Ошибка Backend (${response.status})`);
  }
  return body as T;
}
