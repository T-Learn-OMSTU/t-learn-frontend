export const adminQueryKeys = {
  users: {
    all: ["admin", "users"] as const,
    list: (params?: { search?: string; page?: number }) =>
      ["admin", "users", "list", params] as const,
    detail: (userId: number) => ["admin", "users", userId] as const,
  },
  vocabularies: {
    all: ["admin", "vocabularies"] as const,
    words: (vocabularyId: number, params?: { page?: number }) =>
      ["admin", "vocabularies", vocabularyId, "words", params] as const,
  },
  statistics: {
    all: ["admin", "statistics"] as const,
    user: (userId: number) => ["admin", "statistics", "user", userId] as const,
  },
} as const;
