import { CommentIcon, HeartIcon, TrashIcon } from "./icons";
import "./PostActions.css";

interface PostActionsProps {
  likes: number;
  comments: number;
  liked: boolean;
  onToggleLike: () => void;
  onDelete?: () => void;
}

export function PostActions({
  likes,
  comments,
  liked,
  onToggleLike,
  onDelete,
}: PostActionsProps) {
  return (
    <div className="post-actions">
      <button
        type="button"
        className="post-actions__btn"
        aria-pressed={liked}
        aria-label={`${likes} j'aime`}
        onClick={onToggleLike}
      >
        <HeartIcon />
        <span>{likes}</span>
      </button>
      <button
        type="button"
        className="post-actions__btn"
        aria-label={`${comments} commentaires`}
      >
        <CommentIcon />
        <span>{comments}</span>
      </button>
      {onDelete && (
        <button
          type="button"
          className="post-actions__btn post-actions__btn--delete"
          aria-label="Supprimer le post"
          onClick={onDelete}
        >
          <TrashIcon />
          <span>Supprimer</span>
        </button>
      )}
    </div>
  );
}
