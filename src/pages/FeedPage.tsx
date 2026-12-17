import { useState } from "react";
import { Feed } from "../components/Feed";
import { FeedToolbar } from "../components/FeedToolbar";
import type { SortMode } from "../components/FeedToolbar";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { NewPostForm } from "../components/NewPostForm";
import { SuggestionList } from "../components/SuggestionList";
import { useAuth } from "../context/AuthContext";
import { useCreatePost } from "../hooks/useCreatePost";
import { usePosts } from "../hooks/usePosts";
import type { User } from "../types";

export function FeedPage() {
  // Données du serveur : dans le cache de TanStack Query, jamais dans un useState.
  const { data: posts = [], isPending, error, refetch } = usePosts();
  const { user: me } = useAuth(); // jour 4 : le contexte remplace useMe
  const createPost = useCreatePost();

  // État d'interface : reste local, le serveur n'en sait rien.
  const [followedIds, setFollowedIds] = useState<string[]>([]); // pas de route « suivre » côté backend
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("recent");

  function toggleFollow(userId: string) {
    setFollowedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  }

  // Valeurs dérivées des données du serveur, recalculées à chaque rendu.
  const q = query.trim().toLowerCase();
  const visiblePosts = posts
    .filter((p) => q === "" || p.content.toLowerCase().includes(q))
    .filter((p) => sort !== "favorites" || p.favoritedByMe)
    .toSorted((a, b) =>
      sort === "popular" ? b.likes - a.likes : b.createdAt.localeCompare(a.createdAt),
    );

  // Les auteurs du fil, sauf moi, sans doublon.
  const authors = new Map<string, User>();
  for (const p of posts) {
    if (p.author.id !== me?.id) authors.set(p.author.id, p.author);
  }
  const suggestions = [...authors.values()];

  const emptyMessage =
    q !== "" ? `Aucun post ne contient « ${query.trim()} »`
    : sort === "favorites" ? "Aucun favori pour l'instant"
    : undefined;

  const followingCount = followedIds.length;

  let main;
  if (isPending) {
    main = <p className="feed-status" aria-live="polite">Chargement…</p>;
  } else if (error) {
    main = (
      <div className="feed-status feed-status--error" role="alert">
        <p>Impossible de charger le fil : {error.message}</p>
        <button type="button" className="btn btn--outline btn--sm" onClick={() => refetch()}>
          Réessayer
        </button>
      </div>
    );
  } else {
    main = (
      <>
        <FeedToolbar query={query} onQueryChange={setQuery} sort={sort} onSortChange={setSort} />
        <Feed posts={visiblePosts} currentUserId={me?.id} emptyMessage={emptyMessage} />
      </>
    );
  }

  return (
    <Layout
      header={<Header />}
      sidebar={
        <>
          {/* Le compteur d'abonnements a quitté l'en-tête : il concerne le fil */}
          <p className="feed-following">
            {followingCount === 0
              ? "Vous ne suivez encore personne."
              : `Vous suivez ${followingCount} compte${followingCount > 1 ? "s" : ""}.`}
          </p>
          <SuggestionList
            users={suggestions}
            followedIds={followedIds}
            onToggleFollow={toggleFollow}
          />
        </>
      }
    >
      <NewPostForm
        onCreate={(content) => createPost.mutateAsync(content)}
        pending={createPost.isPending}
        serverError={createPost.error?.message}
      />
      {main}
    </Layout>
  );
}
