import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_NOTICE_TEXT, useUiStore } from "./uiStore";

describe("useUiStore", () => {
  beforeEach(() => {
    useUiStore.setState({
      notice: null,
      theme: "light",
      cardDirectionMode: "random",
      activeVocabularyId: "it",
      activeVocabularyName: "IT & Engineering",
    });
  });

  it("sets and clears notices", () => {
    useUiStore.getState().showDemoNotice();
    expect(useUiStore.getState().notice).toBe(DEMO_NOTICE_TEXT);

    useUiStore.getState().clearNotice();
    expect(useUiStore.getState().notice).toBeNull();
  });

  it("updates active vocabulary and UI preferences", () => {
    useUiStore.getState().setActiveVocabulary("business", "Business Communication");
    useUiStore.getState().setTheme("dark");
    useUiStore.getState().setCardDirectionMode("en");

    const state = useUiStore.getState();
    expect(state.activeVocabularyId).toBe("business");
    expect(state.activeVocabularyName).toBe("Business Communication");
    expect(state.theme).toBe("dark");
    expect(state.cardDirectionMode).toBe("en");
  });
});
