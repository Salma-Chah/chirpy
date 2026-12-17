import type { Post } from "../types";
import { PostCard } from "./PostCard";
import "./Feed.css";

interface FeedProps {
  posts: Post[];
  currentUserId: string | undefined; // undefined tant que /auth/me n'a pas répondu
  emptyMessage?: string;
}

export function Feed({ posts, currentUserId, emptyMessage }: FeedProps) {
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
      {posts.map((post) => (
        <PostCard key={post.id} post={post} isMine={post.author.id === currentUserId} />
      ))}
    </section>
  );
}
