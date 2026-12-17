import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";

// 3.4 : même modèle que useCreatePost. La route bascule (like ↔ unlike) côté serveur.
export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string): Promise<void> => {
      await apiFetch(`/posts/${postId}/like`, { method: "POST" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
