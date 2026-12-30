import type { CardDirection, LearningAction, WordType } from "@t-learn/shared";

export type { CardDirection, LearningAction, WordType };
export type LearningStatus = "NEW" | "ROTATION" | "KNOWN" | "LEARNED";
export type LearningCard = {
  id: number;
  word: string;
  transcription: string;
  translation: string;
  type: WordType;
  example: string;
  exampleTranslation: string;
  topic: string;
  status: LearningStatus;
  stage: number;
  dueAt: number | null;
  penaltyStep: 0 | 1 | 2;
};

export const initialLearningCards: LearningCard[] = [
  {
    id: 1,
    word: "resilient",
    transcription: "[rɪˈzɪl.jənt]",
    translation: "устойчивый, отказоустойчивый",
    type: "ADJECTIVE",
    example: "A resilient network handles failures.",
    exampleTranslation: "Устойчивая сеть справляется со сбоями.",
    topic: "Cloud Systems",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 2,
    word: "bottleneck",
    transcription: "[ˈbɒt.əl.nek]",
    translation: "узкое место, ограничение системы",
    type: "NOUN",
    example: "The database became a bottleneck.",
    exampleTranslation: "База данных стала узким местом.",
    topic: "Performance",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 3,
    word: "deploy",
    transcription: "[dɪˈplɔɪ]",
    translation: "развёртывать, вводить в эксплуатацию",
    type: "VERB",
    example: "We deploy the update at night.",
    exampleTranslation: "Мы развёртываем обновление ночью.",
    topic: "Development",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 4,
    word: "scalable",
    transcription: "[ˈskeɪ.lə.bəl]",
    translation: "масштабируемый",
    type: "ADJECTIVE",
    example: "The service needs a scalable design.",
    exampleTranslation: "Сервису нужен масштабируемый дизайн.",
    topic: "Architecture",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 5,
    word: "throughput",
    transcription: "[ˈθruː.pʊt]",
    translation: "пропускная способность",
    type: "NOUN",
    example: "Throughput increased after the upgrade.",
    exampleTranslation: "После обновления пропускная способность выросла.",
    topic: "Networks",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 6,
    word: "retrieve",
    transcription: "[rɪˈtriːv]",
    translation: "извлекать, получать",
    type: "VERB",
    example: "The client retrieves the user profile.",
    exampleTranslation: "Клиент получает профиль пользователя.",
    topic: "Data",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 7,
    word: "reliable",
    transcription: "[rɪˈlaɪ.ə.bəl]",
    translation: "надёжный",
    type: "ADJECTIVE",
    example: "We need a reliable connection.",
    exampleTranslation: "Нам нужно надёжное соединение.",
    topic: "Networks",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 8,
    word: "constraint",
    transcription: "[kənˈstreɪnt]",
    translation: "ограничение, условие",
    type: "NOUN",
    example: "Memory is a major constraint.",
    exampleTranslation: "Память является серьёзным ограничением.",
    topic: "Engineering",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 9,
    word: "efficiently",
    transcription: "[ɪˈfɪʃ.ənt.li]",
    translation: "эффективно",
    type: "ADVERB",
    example: "The algorithm processes data efficiently.",
    exampleTranslation: "Алгоритм эффективно обрабатывает данные.",
    topic: "Algorithms",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
  {
    id: 10,
    word: "maintain",
    transcription: "[meɪnˈteɪn]",
    translation: "поддерживать, обслуживать",
    type: "VERB",
    example: "The team maintains the application.",
    exampleTranslation: "Команда поддерживает приложение.",
    topic: "Development",
    status: "NEW",
    stage: 0,
    dueAt: null,
    penaltyStep: 0,
  },
];

// В API указаны 8 этапов, но подробно описаны только первые 6 интервалов.
// Для локального демо этапы 7–8 временно используют интервал 3 месяца.
export const reviewIntervalsMs = [
  5 * 60_000,
  60 * 60_000,
  24 * 60 * 60_000,
  7 * 24 * 60 * 60_000,
  30 * 24 * 60 * 60_000,
  90 * 24 * 60 * 60_000,
  90 * 24 * 60 * 60_000,
  90 * 24 * 60 * 60_000,
];

export function getNextLearningCard(cards: LearningCard[], now = Date.now()) {
  const dueCards = cards
    .filter((card) => card.status === "ROTATION" && card.dueAt !== null && card.dueAt <= now)
    .sort((a, b) => (a.dueAt ?? 0) - (b.dueAt ?? 0));
  if (dueCards.length > 0) return dueCards[0];
  return cards.find((card) => card.status === "NEW") ?? null;
}

export function applyCardAnswer(cards: LearningCard[], cardId: number, action: LearningAction) {
  const now = Date.now();
  return cards.map((card) => {
    if (card.id !== cardId) return card;
    if (action === "KNOW") return { ...card, status: "KNOWN" as const, dueAt: null };
    if (action === "UNKNOWN")
      return {
        ...card,
        status: "ROTATION" as const,
        stage: 1,
        dueAt: now,
        penaltyStep: 0 as const,
      };
    if (action === "REMEMBERED") {
      const nextStage = card.stage + 1;
      if (nextStage >= 8)
        return {
          ...card,
          status: "LEARNED" as const,
          stage: 8,
          dueAt: null,
          penaltyStep: 0 as const,
        };
      return {
        ...card,
        status: "ROTATION" as const,
        stage: nextStage,
        dueAt: now + reviewIntervalsMs[nextStage - 1],
        penaltyStep: 0 as const,
      };
    }
    const penaltyStep = card.penaltyStep === 0 ? 1 : 2;
    const delay = penaltyStep === 1 ? 5 * 60_000 : 60 * 60_000;
    return {
      ...card,
      status: "ROTATION" as const,
      dueAt: now + delay,
      penaltyStep: penaltyStep as 1 | 2,
    };
  });
}
