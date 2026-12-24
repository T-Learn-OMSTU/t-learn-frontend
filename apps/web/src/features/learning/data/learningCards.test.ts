import { describe, expect, it } from "vitest";
import {
  applyCardAnswer,
  getNextLearningCard,
  initialLearningCards,
} from "@/features/learning/data/learningCards";

describe("learningCards smoke tests", () => {
  it("returns the first NEW card when no rotation cards are due", () => {
    const next = getNextLearningCard(initialLearningCards, 1_000_000);
    expect(next?.id).toBe(initialLearningCards[0].id);
    expect(next?.status).toBe("NEW");
  });

  it("marks a NEW card as KNOWN when action is KNOW", () => {
    const firstId = initialLearningCards[0].id;
    const updated = applyCardAnswer(initialLearningCards, firstId, "KNOW");
    const target = updated.find((card) => card.id === firstId);

    expect(target?.status).toBe("KNOWN");
    expect(target?.dueAt).toBeNull();
  });

  it("prioritizes due ROTATION cards ahead of NEW cards", () => {
    const firstId = initialLearningCards[0].id;
    const updated = applyCardAnswer(initialLearningCards, firstId, "UNKNOWN");
    const next = getNextLearningCard(updated, Date.now() + 1_000);

    expect(next?.id).toBe(firstId);
    expect(next?.status).toBe("ROTATION");
  });
});
