import { create } from "zustand";

export type ThemeMode = "light" | "dark" | "system";
export type CardDirectionMode = "random" | "en";

export const DEMO_NOTICE_TEXT = "Демонстрационная функция — Backend пока не подключён";

export interface UiState {
  notice: string | null;
  theme: ThemeMode;
  cardDirectionMode: CardDirectionMode;
  activeVocabularyId: string;
  activeVocabularyName: string;
  showNotice: (message: string) => void;
  showDemoNotice: () => void;
  clearNotice: () => void;
  setTheme: (theme: ThemeMode) => void;
  setCardDirectionMode: (mode: CardDirectionMode) => void;
  setActiveVocabulary: (id: string, name: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  notice: null,
  theme: "light",
  cardDirectionMode: "random",
  activeVocabularyId: "it",
  activeVocabularyName: "IT & Engineering",

  showNotice: (message) => set({ notice: message }),
  showDemoNotice: () => set({ notice: DEMO_NOTICE_TEXT }),
  clearNotice: () => set({ notice: null }),
  setTheme: (theme) => set({ theme }),
  setCardDirectionMode: (cardDirectionMode) => set({ cardDirectionMode }),
  setActiveVocabulary: (activeVocabularyId, activeVocabularyName) =>
    set({ activeVocabularyId, activeVocabularyName }),
}));
