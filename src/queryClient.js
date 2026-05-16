import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // prevents auto refetch on tab focus
      retry: 3, // number of retry attempts on failure
    },
  },
});
