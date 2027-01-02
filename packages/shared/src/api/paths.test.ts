import { describe, expect, it } from "vitest";
import { API_ENDPOINTS, buildApiPath } from "./paths";

describe("OpenAPI typed paths", () => {
  it("returns static paths unchanged", () => {
    expect(buildApiPath(API_ENDPOINTS.auth.sendOtp)).toBe("/api/v1/auth/send");
    expect(buildApiPath(API_ENDPOINTS.learning.nextCard)).toBe("/api/v1/learning/cards/next");
  });

  it("substitutes and URL-encodes path parameters", () => {
    expect(buildApiPath(API_ENDPOINTS.statistics.vocabularyProgress, { vocabularyId: 42 })).toBe(
      "/api/v1/statistics/vocabularies/42/progress",
    );

    expect(buildApiPath(API_ENDPOINTS.admin.userRole, { userId: "user/123" })).toBe(
      "/api/v1/admin/users/user%2F123/role",
    );
  });

  it("throws when a required path parameter is missing at runtime", () => {
    expect(() => buildApiPath(API_ENDPOINTS.learning.answerWord, {} as { wordId: string })).toThrow(
      'Missing required path parameter "wordId"',
    );
  });
});
