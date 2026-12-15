import type { Post } from "../types";
import { PostActions } from "./PostActions";
import { PostBody } from "./PostBody";
import { PostHeader } from "./PostHeader";
import "./PostCard.css";

interface PostCardProps {
  post: Post;
  onToggleLike: () => void;
  onDelete?: () => void;
}

// PostCard reçoit l'objet entier ; chaque sous-composant ne reçoit que ce qu'il utilise.
export function PostCard({ post, onToggleLike, onDelete }: PostCardProps) {
  return (
    <article className="post-card">
      <PostHeader author={post.author} createdAt={post.createdAt} />
      <PostBody content={post.content} />
      <PostActions
        likes={post.likes}
        comments={post.comments}
        liked={post.likedByMe}
        onToggleLike={onToggleLike}
        onDelete={onDelete}
      />
    </article>
  );
}
