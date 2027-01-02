import { describe, expect, it, vi } from "vitest";
import { createApiClient } from "./client";
import { ApiError } from "./errors";

function createJsonResponse(body: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  if (!headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

describe("createApiClient", () => {
  it("normalizes baseUrl and reports configuration status", () => {
    const configured = createApiClient({ baseUrl: "  https://api.example.com///  " });
    const unconfigured = createApiClient({ baseUrl: "   " });

    expect(configured.baseUrl).toBe("https://api.example.com");
    expect(configured.isConfigured()).toBe(true);
    expect(unconfigured.baseUrl).toBe("");
    expect(unconfigured.isConfigured()).toBe(false);
  });

  it("throws API_NOT_CONFIGURED when baseUrl is empty", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const client = createApiClient({ baseUrl: "", fetchImpl });

    await expect(client.get("/api/v1/vocabularies")).rejects.toMatchObject({
      name: "ApiError",
      status: 0,
      code: "API_NOT_CONFIGURED",
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("builds URL with normalized path and query parameters", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(createJsonResponse({ items: [] }, { status: 200 }));
    const client = createApiClient({ baseUrl: "https://api.example.com/", fetchImpl });

    await client.get("api/v1/admin/users", {
      query: { page: 2, limit: 20, active: true, empty: null, skipped: undefined },
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.example.com/api/v1/admin/users?page=2&limit=20&active=true");
    expect(init?.method).toBe("GET");
    expect(new Headers(init?.headers).get("Accept")).toBe("application/json");
  });

  it("attaches Bearer token unless skipAuth or Authorization header is provided", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => createJsonResponse({ ok: true }));
    const getToken = vi.fn(() => "secret-token");
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      getToken,
      fetchImpl,
    });

    await client.get("/api/v1/protected");
    await client.post("/api/v1/public", { email: "a@b.c" }, { skipAuth: true });
    await client.get("/api/v1/custom", { headers: { Authorization: "Bearer custom" } });

    expect(new Headers(fetchImpl.mock.calls[0][1]?.headers).get("Authorization")).toBe(
      "Bearer secret-token",
    );
    expect(new Headers(fetchImpl.mock.calls[1][1]?.headers).get("Authorization")).toBeNull();
    expect(new Headers(fetchImpl.mock.calls[2][1]?.headers).get("Authorization")).toBe(
      "Bearer custom",
    );
    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it("serializes JSON body and passes raw bodies through untouched", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => createJsonResponse({ ok: true }));
    const client = createApiClient({ baseUrl: "https://api.example.com", fetchImpl });

    await client.post("/api/v1/json", { key: "value" });
    const jsonInit = fetchImpl.mock.calls[0][1];
    expect(jsonInit?.method).toBe("POST");
    expect(jsonInit?.body).toBe('{"key":"value"}');
    expect(new Headers(jsonInit?.headers).get("Content-Type")).toBe("application/json");

    const params = new URLSearchParams({ a: "1" });
    await client.put("/api/v1/raw", params);
    const rawInit = fetchImpl.mock.calls[1][1];
    expect(rawInit?.method).toBe("PUT");
    expect(rawInit?.body).toBe(params);
    expect(new Headers(rawInit?.headers).get("Content-Type")).toBeNull();
  });

  it("supports patch and delete helpers and all response types", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response("plain-text", { status: 200 }))
      .mockResolvedValueOnce(new Response("binary-data", { status: 200 }))
      .mockResolvedValueOnce(new Response("", { status: 200 }));

    const client = createApiClient({ baseUrl: "https://api.example.com", fetchImpl });

    const voidResult = await client.delete<void>("/api/v1/items/1");
    expect(voidResult).toBeUndefined();
    expect(fetchImpl.mock.calls[0][1]?.method).toBe("DELETE");

    const textResult = await client.patch<string>(
      "/api/v1/items/1",
      { name: "updated" },
      { responseType: "text" },
    );
    expect(textResult).toBe("plain-text");
    expect(fetchImpl.mock.calls[1][1]?.method).toBe("PATCH");

    const blobResult = await client.get<Blob>("/api/v1/export", { responseType: "blob" });
    expect(await blobResult.text()).toBe("binary-data");

    const emptyJsonResult = await client.get<undefined>("/api/v1/empty");
    expect(emptyJsonResult).toBeUndefined();
  });

  it("parses JSON error response into ApiError and triggers onUnauthorized/onForbidden", async () => {
    const onUnauthorized = vi.fn();
    const onForbidden = vi.fn();
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        createJsonResponse({ code: "TOKEN_EXPIRED", message: "Токен истек" }, { status: 401 }),
      )
      .mockResolvedValueOnce(
        createJsonResponse({ code: "INVALID_CODE", message: "Неверный код" }, { status: 401 }),
      )
      .mockResolvedValueOnce(
        createJsonResponse({ code: "ACCESS_DENIED", message: "Доступ запрещен" }, { status: 403 }),
      )
      .mockResolvedValueOnce(
        new Response("Bad Gateway", { status: 502, headers: { "content-type": "text/plain" } }),
      );

    const client = createApiClient({
      baseUrl: "https://api.example.com",
      onUnauthorized,
      onForbidden,
      fetchImpl,
    });

    await expect(client.get("/api/v1/private")).rejects.toMatchObject({
      status: 401,
      code: "TOKEN_EXPIRED",
      message: "Токен истек",
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized.mock.calls[0][0]).toBeInstanceOf(ApiError);
    expect(onUnauthorized.mock.calls[0][1]).toBe("/api/v1/private");

    await expect(
      client.post("/api/v1/auth/verify", { code: "000000" }, { skipAuth: true }),
    ).rejects.toMatchObject({
      status: 401,
      code: "INVALID_CODE",
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    await expect(client.get("/api/v1/admin/users")).rejects.toMatchObject({
      status: 403,
      code: "ACCESS_DENIED",
      message: "Доступ запрещен",
    });
    expect(onForbidden).toHaveBeenCalledTimes(1);
    expect(onForbidden.mock.calls[0][1]).toBe("/api/v1/admin/users");

    await expect(client.get("/api/v1/broken")).rejects.toMatchObject({
      status: 502,
      code: null,
      message: "Ошибка Backend (502)",
    });
  });
});
