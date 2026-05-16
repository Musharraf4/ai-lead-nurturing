import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSelectedLocationStore = create(
  persist(
    (set) => ({
      selectedLocation: null,
      setSelectedLocation: (value) => set({ selectedLocation: value }),
    }),
    {
      name: "selected_location",
      storage: {
        getItem: (name) => {
          const str = sessionStorage.getItem(name);
          return str ? JSON.parse(str) : null;
        },
        setItem: (name, value) => {
          sessionStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name) => {
          sessionStorage.removeItem(name);
        },
      },
    }
  )
);
