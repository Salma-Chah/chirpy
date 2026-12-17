import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";

// E1 — DELETE /posts/:id répond 204 No Content : pas de corps, donc pas de res.json().
export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string): Promise<void> => {
      await apiFetch(`/posts/${postId}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
