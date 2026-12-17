// Partie 2 — v1 « à la main », conservée pour comparaison. N'est plus utilisée par App (voir usePosts.ts).
import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

interface UsePostsResult {
  posts: Post[];
  loading: boolean;
  error: Error | null;
}

export function usePostsV1(): UsePostsResult {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();

    apiFetch("/posts", { signal: ctrl.signal })
      .then((res) => res.json())
      .then((data: Post[]) => setPosts(data))
      .catch((err: Error) => {
        // Une requête annulée (démontage, StrictMode) n'est pas une erreur à afficher.
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => {
        // Sans ce test, la requête annulée du StrictMode remettrait loading à false trop tôt.
        if (!ctrl.signal.aborted) setLoading(false);
      });

    return () => ctrl.abort(); // nettoyage : annule la requête en cours
  }, []); // [] : une seule fois, au montage

  return { posts, loading, error };
}
