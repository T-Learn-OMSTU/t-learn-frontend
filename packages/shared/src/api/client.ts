import { ApiError } from "./errors";
import type { ApiErrorBody } from "./types";

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryParamValue>;
export type ResponseType = "json" | "blob" | "text" | "void";

export interface ApiClientConfig {
  baseUrl: string;
  getToken?: () => string | null;
  onUnauthorized?: (error: ApiError, path: string) => void;
  onForbidden?: (error: ApiError, path: string) => void;
  fetchImpl?: typeof fetch;
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: QueryParams;
  skipAuth?: boolean;
  responseType?: ResponseType;
}

export interface ApiClient {
  readonly baseUrl: string;
  isConfigured(): boolean;
  request<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  get<T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">): Promise<T>;
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ): Promise<T>;
  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ): Promise<T>;
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ): Promise<T>;
  delete<T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">): Promise<T>;
}

function isRawBody(body: unknown): body is BodyInit {
  if (typeof body === "string") return true;
  if (typeof FormData !== "undefined" && body instanceof FormData) return true;
  if (typeof Blob !== "undefined" && body instanceof Blob) return true;
  if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) return true;
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return true;
  if (typeof ReadableStream !== "undefined" && body instanceof ReadableStream) return true;
  return false;
}

function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  if (!query) return url;

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined) {
      searchParams.set(key, String(value));
    }
  }

  const queryString = searchParams.toString();
  return queryString ? `${url}?${queryString}` : url;
}

async function parseErrorBody(response: Response): Promise<Partial<ApiErrorBody> | null> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return null;

  try {
    const parsed: unknown = await response.json();
    if (parsed && typeof parsed === "object") {
      return parsed as Partial<ApiErrorBody>;
    }
    return null;
  } catch {
    return null;
  }
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  const normalizedBaseUrl = config.baseUrl.trim().replace(/\/+$/, "");
  const fetchFn =
    config.fetchImpl ??
    ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));

  async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    if (!normalizedBaseUrl) {
      throw new ApiError({
        status: 0,
        code: "API_NOT_CONFIGURED",
        message: "Не задан адрес Backend. Укажите VITE_API_URL в .env.local",
      });
    }

    const {
      body,
      query,
      skipAuth = false,
      responseType = "json",
      headers: rawHeaders,
      ...restInit
    } = options;
    const headers = new Headers(rawHeaders);

    if (!headers.has("Accept") && responseType === "json") {
      headers.set("Accept", "application/json");
    }

    if (!skipAuth) {
      const token = config.getToken?.();
      if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }

    let requestBody: BodyInit | undefined;
    if (body !== undefined && body !== null) {
      if (isRawBody(body)) {
        requestBody = body;
      } else {
        if (!headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        requestBody = JSON.stringify(body);
      }
    }

    const response = await fetchFn(buildUrl(normalizedBaseUrl, path, query), {
      ...restInit,
      headers,
      body: requestBody,
    });

    if (!response.ok) {
      const errorBody = await parseErrorBody(response);
      const apiError = new ApiError({
        status: response.status,
        code: typeof errorBody?.code === "string" ? errorBody.code : null,
        message:
          typeof errorBody?.message === "string" && errorBody.message.length > 0
            ? errorBody.message
            : `Ошибка Backend (${response.status})`,
        details: errorBody,
      });

      if (response.status === 401 && !skipAuth) {
        config.onUnauthorized?.(apiError, path);
      } else if (response.status === 403) {
        config.onForbidden?.(apiError, path);
      }

      throw apiError;
    }

    if (response.status === 204 || response.status === 205 || responseType === "void") {
      return undefined as T;
    }

    if (responseType === "blob") {
      return (await response.blob()) as T;
    }

    if (responseType === "text") {
      return (await response.text()) as T;
    }

    const text = await response.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  }

  return {
    baseUrl: normalizedBaseUrl,
    isConfigured: () => normalizedBaseUrl.length > 0,
    request,
    get: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "GET" }),
    post: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "POST", body }),
    put: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "PUT", body }),
    patch: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "method" | "body">,
    ) => request<T>(path, { ...options, method: "PATCH", body }),
    delete: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "DELETE" }),
  };
}
