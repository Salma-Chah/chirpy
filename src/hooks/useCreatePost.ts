import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (content: string): Promise<Post> => {
      const res = await apiFetch("/posts", {
        method: "POST",
        body: JSON.stringify({ content }),
      });
      return res.json();
    },
    // ["posts"] devient périmée : TanStack Query la recharge, le fil se met à jour.
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
