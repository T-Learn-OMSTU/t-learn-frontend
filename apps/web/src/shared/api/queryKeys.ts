export const webQueryKeys = {
  vocabularies: {
    all: ["vocabularies"] as const,
    selected: () => ["vocabularies", "selected"] as const,
  },
  learning: {
    all: ["learning"] as const,
    nextCard: () => ["learning", "next-card"] as const,
  },
  statistics: {
    all: ["statistics"] as const,
    memorizedPerDay: () => ["statistics", "memorized-per-day"] as const,
    vocabularyProgress: (vocabularyId: number) =>
      ["statistics", "vocabulary", vocabularyId] as const,
  },
} as const;
