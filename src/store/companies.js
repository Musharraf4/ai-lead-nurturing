import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCompaniesStore = create(
  persist(
    (set) => ({
      companies: [],
      setCompanies: (value) => set({ companies: value }),
    }),
    {
      name: "companies",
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
