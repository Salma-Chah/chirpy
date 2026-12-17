import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

interface EditPostInput {
  postId: string;
  content: string;
}

// E2 — PATCH /posts/:id avec { content }. mutationFn ne reçoit qu'un argument : on passe un objet.
export function useEditPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ postId, content }: EditPostInput): Promise<Post> => {
      const res = await apiFetch(`/posts/${postId}`, {
        method: "PATCH",
        body: JSON.stringify({ content }),
      });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
