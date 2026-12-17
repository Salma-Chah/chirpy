// Bonus 1 — like optimiste. Pour l'essayer : dans PostCard, importez ce hook à la place de useToggleLike.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

export function useToggleLikeOptimistic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string): Promise<void> => {
      await apiFetch(`/posts/${postId}/like`, { method: "POST" });
    },
    // 1. Avant l'appel : on modifie le cache tout de suite et on garde une copie.
    onMutate: async (postId) => {
      await qc.cancelQueries({ queryKey: ["posts"] }); // un rechargement en cours écraserait notre modif
      const previous = qc.getQueryData<Post[]>(["posts"]);
      qc.setQueryData<Post[]>(["posts"], (old) =>
        old?.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? p.likes - 1 : p.likes + 1 }
            : p,
        ),
      );
      return { previous }; // devient le « context » de onError
    },
    // 2. En cas d'échec : on remet la copie.
    onError: (_err, _postId, context) => {
      if (context?.previous) qc.setQueryData(["posts"], context.previous);
    },
    // 3. Dans tous les cas : on resynchronise avec le serveur.
    onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
