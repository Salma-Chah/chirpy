import type { Post } from "../types";
import { PostCard } from "./PostCard";
import "./Feed.css";

interface FeedProps {
  posts: Post[];
}

export function Feed({ posts }: FeedProps) {
  if (posts.length === 0) {
    return (
      <section className="feed feed--empty" aria-label="Fil d'actualité">
        <p className="feed__empty-message">Aucun post pour l'instant</p>
      </section>
    );
  }

  return (
    <section className="feed" aria-label="Fil d'actualité">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  );
}
