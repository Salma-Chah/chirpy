import type { Post } from "../types";
import { PostCard } from "./PostCard";
import "./Feed.css";

interface FeedProps {
  posts: Post[];
  currentUsername: string;
  onToggleLike: (postId: string) => void;
  onToggleFavorite: (postId: string) => void;
  onUpdate: (postId: string, content: string) => Promise<void>;
  onDelete: (postId: string) => Promise<void>;
  emptyMessage?: string;
}

export function Feed({
  posts,
  currentUsername,
  onToggleLike,
  onToggleFavorite,
  onUpdate,
  onDelete,
  emptyMessage,
}: FeedProps) {
  if (posts.length === 0) {
    return (
      <div className="feed-empty">
        <p className="feed-empty__title">{emptyMessage ?? "Aucun post pour l'instant"}</p>
        <p className="feed-empty__text">Les nouveaux posts apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <section className="feed" aria-label="Fil d'actualité">
      {posts.map((post) => {
        const isOwnPost = post.author.username === currentUsername;
        return (
          <PostCard
            key={post.id}
            post={post}
            onToggleLike={() => onToggleLike(post.id)}
            onToggleFavorite={() => onToggleFavorite(post.id)}
            onUpdate={isOwnPost ? (content) => onUpdate(post.id, content) : undefined}
            onDelete={isOwnPost ? () => onDelete(post.id) : undefined}
          />
        );
      })}
    </section>
  );
}
