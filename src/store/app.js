import { create } from "zustand";

export const useAppStore = create((set) => ({
  sidebarClosed: false,
  toggleSidebar: () => set((state) => ({ sidebarClosed: !state.sidebarClosed })),
  setSidebarClosed: (value) => set({ sidebarClosed: value }),
}));
