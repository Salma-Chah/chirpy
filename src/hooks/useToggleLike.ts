import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string): Promise<Post> => {
      const res = await apiFetch(`/posts/${postId}/like`, {
        method: "POST",
      });
      return res.json();
    },
    onMutate: async (postId: string) => {
      await qc.cancelQueries({ queryKey: ["posts"] });
      const previousPosts = qc.getQueryData<Post[]>(["posts"]);
      qc.setQueryData<Post[]>(["posts"], (old) =>
        old?.map((p) =>
          p.id === postId
            ? {
                ...p,
                likedByMe: !p.likedByMe,
                likes: p.likedByMe ? p.likes - 1 : p.likes + 1,
              }
            : p,
        ),
      );
      return { previousPosts };
    },
    onError: (_err, _postId, context) => {
      if (context?.previousPosts) {
        qc.setQueryData(["posts"], context.previousPosts);
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
