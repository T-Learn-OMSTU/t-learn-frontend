import { describe, expect, it } from "vitest";
import { ApiError, isApiError } from "./errors";

describe("ApiError", () => {
  it("sets fields and defaults code to null", () => {
    const error = new ApiError({
      status: 500,
      message: "Internal error",
    });

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.name).toBe("ApiError");
    expect(error.status).toBe(500);
    expect(error.message).toBe("Internal error");
    expect(error.code).toBeNull();
    expect(error.details).toBeUndefined();
  });

  it("preserves optional code and details", () => {
    const details = { code: "INVALID_OTP", message: "Wrong code" };
    const error = new ApiError({
      status: 400,
      code: "INVALID_OTP",
      message: "Wrong code",
      details,
    });

    expect(error.code).toBe("INVALID_OTP");
    expect(error.details).toEqual(details);
  });

  it("exposes status helper getters", () => {
    const unauthorized = new ApiError({ status: 401, message: "Unauthorized" });
    const forbidden = new ApiError({ status: 403, message: "Forbidden" });
    const notFound = new ApiError({ status: 404, message: "Not found" });
    const rateLimited = new ApiError({ status: 429, message: "Too many requests" });

    expect(unauthorized.isUnauthorized).toBe(true);
    expect(unauthorized.isForbidden).toBe(false);
    expect(unauthorized.isNotFound).toBe(false);
    expect(unauthorized.isRateLimited).toBe(false);

    expect(forbidden.isForbidden).toBe(true);
    expect(notFound.isNotFound).toBe(true);
    expect(rateLimited.isRateLimited).toBe(true);
  });
});

describe("isApiError", () => {
  it("returns true for ApiError instances", () => {
    expect(isApiError(new ApiError({ status: 400, message: "Bad request" }))).toBe(true);
  });

  it("returns false for plain Error and non-error values", () => {
    expect(isApiError(new Error("Generic"))).toBe(false);
    expect(isApiError({ status: 400, message: "Fake" })).toBe(false);
    expect(isApiError(null)).toBe(false);
    expect(isApiError(undefined)).toBe(false);
    expect(isApiError("error")).toBe(false);
  });
});
