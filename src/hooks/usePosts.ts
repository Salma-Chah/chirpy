import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

// Partie 3 — v2 : plus d'état, plus d'effet, plus d'AbortController.
export function usePosts() {
  return useQuery({
    queryKey: ["posts"],
    queryFn: async ({ signal }): Promise<Post[]> => {
      const res = await apiFetch("/posts", { signal });
      return res.json();
    },
  });
}
