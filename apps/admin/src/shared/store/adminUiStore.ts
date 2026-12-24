import { create } from "zustand";

export interface AdminUiState {
  sidebarCollapsed: boolean;
  searchQuery: string;
  notice: string | null;
  toggleSidebar: () => void;
  setSearchQuery: (query: string) => void;
  showNotice: (message: string) => void;
  clearNotice: () => void;
}

export const useAdminUiStore = create<AdminUiState>((set) => ({
  sidebarCollapsed: false,
  searchQuery: "",
  notice: null,

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  showNotice: (notice) => set({ notice }),
  clearNotice: () => set({ notice: null }),
}));
