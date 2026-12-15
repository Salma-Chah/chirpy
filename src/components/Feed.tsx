import type { Post } from "../types";
import { PostCard } from "./PostCard";
import "./Feed.css";

interface FeedProps {
  posts: Post[];
  currentUserId: string;
  query?: string;
  onToggleLike: (postId: string) => void;
  onDelete: (postId: string) => void;
}

export function Feed({
  posts,
  currentUserId,
  query = "",
  onToggleLike,
  onDelete,
}: FeedProps) {
  const trimmedQuery = query.trim();

  if (posts.length === 0) {
    if (trimmedQuery.length > 0) {
      return (
        <div className="feed-empty">
          <p className="feed-empty__title">
            Aucun post ne contient « {trimmedQuery} »
          </p>
          <p className="feed-empty__text">
            Essayez avec un autre mot-clé.
          </p>
        </div>
      );
    }

    return (
      <div className="feed-empty">
        <p className="feed-empty__title">Aucun post pour l'instant</p>
        <p className="feed-empty__text">Les nouveaux posts apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <section className="feed" aria-label="Fil d'actualité">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onToggleLike={() => onToggleLike(post.id)}
          onDelete={
            post.author.id === currentUserId
              ? () => onDelete(post.id)
              : undefined
          }
        />
      ))}
    </section>
  );
}
