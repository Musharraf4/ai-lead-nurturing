import { createClient } from "@supabase/supabase-js";
import { useSupabaseTokensStore } from "./store/supabaseTokens";
import { queryClient } from "./queryClient";
import { ROUTE_LOGIN } from "./routes";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const getSupabaseClient = () => {
  const accessToken = useSupabaseTokensStore.getState().accessToken;

  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
};

export const handleErrorResponse = async (error, queryKey) => {
  const { refreshToken, setTokens } = useSupabaseTokensStore.getState();
  const jwtErrorMessages = [
    "JWT expired",
    "Invalid JWT",
    "invalid claim",
    "Edge Function returned a non-2xx status code",
  ];
  const shouldRefresh = error && jwtErrorMessages.some((msg) => error.message?.includes(msg));

  if (!shouldRefresh) {
    throw error;
  }

  try {
    const { data: newTokens, error: newError } = await getSupabaseClient().auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (newError) {
      console.error("❌ Token refresh error:", newError, queryKey);
      sessionStorage.clear();
      window.location.href = ROUTE_LOGIN;
    }

    if (!newTokens?.session) {
      console.warn("⚠️ No session returned from refresh.", queryKey);
      sessionStorage.clear();
      window.location.href = ROUTE_LOGIN;
    }

    // Update Zustand store with new tokens
    setTokens({
      accessToken: newTokens.session.access_token,
      refreshToken: newTokens.session.refresh_token,
    });
    queryClient.invalidateQueries({ queryKey: [queryKey] });
    console.log("🔄 Supabase tokens refreshed successfully");
    return newTokens.session.access_token;
  } catch (err) {
    console.error("🔥 Failed to refresh session:", err);
    sessionStorage.clear();
    window.location.href = ROUTE_LOGIN;
  }
};
