import { getSupabaseClient } from "@/supabaseClient";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSupabaseTokensStore = create(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      setTokens: ({ accessToken, refreshToken }) => set({ accessToken, refreshToken }),
      refreshTokens: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return null;

        try {
          const { data: newTokens, error } = await getSupabaseClient().auth.refreshSession({
            refresh_token: refreshToken,
          });
          if (error) {
            console.error("Failed to refresh session:", error);
            return null;
          }
          set({
            accessToken: newTokens.access_token,
            refreshToken: newTokens.refresh_token,
          });

          return newTokens.access_token;
        } catch (error) {
          console.error("Failed to refresh session:", error);
          return null;
        }
      },
    }),
    {
      name: "supabase_tokens",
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
