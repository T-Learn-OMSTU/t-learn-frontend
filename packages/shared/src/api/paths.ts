import type { paths } from "./schema";

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

export type ApiPath = keyof paths;

export type PathsForMethod<M extends HttpMethod> = {
  [P in ApiPath]: Exclude<paths[P][M], undefined> extends never ? never : P;
}[ApiPath];

export type GetPath = PathsForMethod<"get">;
export type PostPath = PathsForMethod<"post">;
export type PutPath = PathsForMethod<"put">;
export type PatchPath = PathsForMethod<"patch">;
export type DeletePath = PathsForMethod<"delete">;

type ExtractPathParams<T extends string> = T extends `${string}{${infer Param}}${infer Rest}`
  ? Param | ExtractPathParams<Rest>
  : never;

export type PathParams<P extends ApiPath> = [ExtractPathParams<P>] extends [never]
  ? Record<string, never>
  : Record<ExtractPathParams<P>, string | number>;

export function buildApiPath<P extends ApiPath>(
  path: P,
  ...args: [ExtractPathParams<P>] extends [never] ? [] : [params: PathParams<P>]
): string {
  const params = args[0] as Record<string, string | number> | undefined;
  if (!params) return path;

  return path.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const value = params[key];
    if (value === undefined) {
      throw new Error(`Missing required path parameter "${key}" for "${path}"`);
    }
    return encodeURIComponent(String(value));
  });
}

export const API_ENDPOINTS = {
  auth: {
    sendOtp: "/api/v1/auth/send" satisfies PostPath,
    verifyOtp: "/api/v1/auth/verify" satisfies PostPath,
    logout: "/api/v1/auth/logout" satisfies PostPath,
  },
  learning: {
    nextCard: "/api/v1/learning/cards/next" satisfies GetPath,
    answerWord: "/api/v1/learning/words/{wordId}/answer" satisfies PostPath,
    resetVocabularyProgress:
      "/api/v1/learning/progress/vocabularies/{vocabularyId}/reset" satisfies PostPath,
    resetAllProgress: "/api/v1/learning/progress/reset-all" satisfies PostPath,
  },
  vocabularies: {
    list: "/api/v1/vocabularies" satisfies GetPath,
    selected: "/api/v1/vocabularies/selected" satisfies GetPath & PutPath,
  },
  statistics: {
    memorizedPerDay: "/api/v1/statistics/memorized-per-day" satisfies GetPath,
    vocabularyProgress: "/api/v1/statistics/vocabularies/{vocabularyId}/progress" satisfies GetPath,
  },
  admin: {
    users: "/api/v1/admin/users" satisfies GetPath,
    userById: "/api/v1/admin/users/{userId}" satisfies GetPath,
    userRole: "/api/v1/admin/users/{userId}/role" satisfies PatchPath,
    userStatistics: "/api/v1/admin/statistics/users/{userId}" satisfies GetPath,
    exportStatistics: "/api/v1/admin/statistics/export" satisfies GetPath,
    importVocabulary: "/api/v1/admin/vocabularies/import" satisfies PostPath,
    vocabularyById: "/api/v1/admin/vocabularies/{vocabularyId}" satisfies PatchPath & DeletePath,
    exportVocabulary: "/api/v1/admin/vocabularies/{vocabularyId}/export" satisfies GetPath,
    vocabularyWords: "/api/v1/admin/vocabularies/{vocabularyId}/words" satisfies GetPath & PostPath,
    wordById: "/api/v1/admin/words/{wordId}" satisfies PatchPath & DeletePath,
  },
} as const;
