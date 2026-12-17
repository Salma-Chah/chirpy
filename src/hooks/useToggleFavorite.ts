import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";

// E3 — POST /posts/:id/favorite bascule le favori, exactement comme le like.
export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string): Promise<void> => {
      await apiFetch(`/posts/${postId}/favorite`, { method: "POST" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
