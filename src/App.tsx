import { useState } from "react";
import { Feed } from "./components/Feed";
import { FeedToolbar } from "./components/FeedToolbar";
import type { SortMode } from "./components/FeedToolbar";
import { Header } from "./components/Header";
import { Layout } from "./components/Layout";
import { NewPostForm } from "./components/NewPostForm";
import { SuggestionList } from "./components/SuggestionList";
import { useCreatePost } from "./hooks/useCreatePost";
import { useDeletePost } from "./hooks/useDeletePost";
import { useMe } from "./hooks/useMe";
import { usePosts } from "./hooks/usePosts";
import { useToggleFavorite } from "./hooks/useToggleFavorite";
import { useToggleLike } from "./hooks/useToggleLike";
import { useUpdatePost } from "./hooks/useUpdatePost";

function App() {
  const { data: posts = [], isPending, error } = usePosts();
  const createPost = useCreatePost();
  const { data: me, error: meError } = useMe();
  const toggleLike = useToggleLike();
  const deletePost = useDeletePost();
  const updatePost = useUpdatePost();
  const toggleFavorite = useToggleFavorite();

  // États UI locaux (aucune donnée serveur stockée dans useState)
  const [followedIds, setFollowedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("recent");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  function handleCreate(content: string, onSuccess: () => void) {
    createPost.mutate(content, { onSuccess });
  }

  function handleToggleLike(postId: string) {
    toggleLike.mutate(postId);
  }

  function handleToggleFavorite(postId: string) {
    toggleFavorite.mutate(postId);
  }

  async function handleUpdate(postId: string, content: string) {
    await updatePost.mutateAsync({ postId, content });
  }

  async function handleDelete(postId: string) {
    await deletePost.mutateAsync(postId);
  }

  function toggleFollow(userId: string) {
    setFollowedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  }

  // Valeurs dérivées : recalculées à chaque rendu, jamais stockées
  const q = query.trim().toLowerCase();
  const visiblePosts = posts
    .filter((p) => !favoritesOnly || Boolean(p.favoritedByMe))
    .filter((p) => q === "" || p.content.toLowerCase().includes(q))
    .toSorted((a, b) =>
      sort === "popular" ? b.likes - a.likes : b.createdAt.localeCompare(a.createdAt),
    );

  const suggestions = Array.from(
    new Map(posts.map((p) => [p.author.id, p.author])).values(),
  ).filter((u) => u.id !== me?.id);

  let emptyMessage: string | undefined;
  if (q !== "") {
    emptyMessage = `Aucun post ne contient « ${query.trim()} »`;
  } else if (favoritesOnly) {
    emptyMessage = "Aucun post en favori pour l'instant";
  }

  return (
    <Layout
      header={<Header followingCount={followedIds.length} />}
      sidebar={
        <SuggestionList
          users={suggestions}
          followedIds={followedIds}
          onToggleFollow={toggleFollow}
        />
      }
    >
      {meError && <p role="alert" className="feed-status feed-status--error">Token de développement refusé. Reconnectez-vous au backend.</p>}
      {(toggleLike.error || toggleFavorite.error) && <p role="alert" className="feed-status feed-status--error">{(toggleLike.error ?? toggleFavorite.error)?.message}</p>}
      <NewPostForm
        onCreate={handleCreate}
        isPending={createPost.isPending}
        serverError={createPost.error?.message ?? null}
      />
      <FeedToolbar
        query={query}
        onQueryChange={setQuery}
        sort={sort}
        onSortChange={setSort}
        favoritesOnly={favoritesOnly}
        onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
      />
      {isPending ? (
        <p className="feed-status">Chargement…</p>
      ) : error ? (
        <p className="feed-status feed-status--error" role="alert">
          Erreur : {error.message}
        </p>
      ) : (
        <Feed
          posts={visiblePosts}
          currentUsername={me?.username ?? ""}
          onToggleLike={handleToggleLike}
          onToggleFavorite={handleToggleFavorite}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          emptyMessage={emptyMessage}
        />
      )}
    </Layout>
  );
}

export default App;
