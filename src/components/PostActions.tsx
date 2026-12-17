import { BookmarkIcon, CommentIcon, EditIcon, HeartIcon, TrashIcon } from "./icons";
import "./PostActions.css";

interface PostActionsProps {
  likes: number;
  comments: number;
  liked: boolean;
  favorited: boolean;
  onToggleLike: () => void;
  onToggleFavorite: () => void;
  onEdit?: () => void; // présent seulement sur les posts de l'utilisateur connecté
  onDelete?: () => void; // présent seulement sur les posts de l'utilisateur connecté
  isDeleting?: boolean;
}

export function PostActions({
  likes,
  comments,
  liked,
  favorited,
  onToggleLike,
  onToggleFavorite,
  onEdit,
  onDelete,
  isDeleting = false,
}: PostActionsProps) {
  return (
    <div className="post-actions">
      <button
        type="button"
        className="post-actions__btn"
        aria-pressed={liked}
        aria-label={`J'aime, ${likes}`}
        onClick={onToggleLike}
      >
        <HeartIcon />
        <span>{likes}</span>
      </button>
      <button type="button" className="post-actions__btn" aria-label={`${comments} commentaires`}>
        <CommentIcon />
        <span>{comments}</span>
      </button>
      <button
        type="button"
        className="post-actions__btn"
        aria-pressed={favorited}
        aria-label={favorited ? "Retirer des favoris" : "Ajouter aux favoris"}
        onClick={onToggleFavorite}
      >
        <BookmarkIcon />
      </button>
      {(onEdit || onDelete) && (
        <div className="post-actions__owner">
          {onEdit && (
            <button
              type="button"
              className="post-actions__btn"
              aria-label="Modifier ce post"
              onClick={onEdit}
            >
              <EditIcon />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="post-actions__btn post-actions__btn--danger"
              aria-label="Supprimer ce post"
              disabled={isDeleting}
              onClick={onDelete}
            >
              <TrashIcon />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
