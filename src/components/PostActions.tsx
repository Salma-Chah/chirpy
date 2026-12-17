import { BookmarkIcon, EditIcon, HeartIcon, TrashIcon } from "./icons";
import "./PostActions.css";

interface PostActionsProps {
  likes: number;
  liked: boolean;
  favorited: boolean;
  busy: boolean; // une mutation de la carte est en cours : on évite le double clic
  onToggleLike: () => void;
  onToggleFavorite: () => void;
  onEdit?: () => void; // présents seulement sur les posts de l'utilisateur connecté
  onDelete?: () => void;
}

export function PostActions({
  likes,
  liked,
  favorited,
  busy,
  onToggleLike,
  onToggleFavorite,
  onEdit,
  onDelete,
}: PostActionsProps) {
  return (
    <div className="post-actions">
      <button
        type="button"
        className="post-actions__btn"
        aria-pressed={liked}
        aria-label={`J'aime, ${likes}`}
        disabled={busy}
        onClick={onToggleLike}
      >
        <HeartIcon />
        <span>{likes}</span>
      </button>
      <button
        type="button"
        className="post-actions__btn"
        aria-pressed={favorited}
        aria-label="Favori"
        disabled={busy}
        onClick={onToggleFavorite}
      >
        <BookmarkIcon />
      </button>
      {(onEdit || onDelete) && (
        <span className="post-actions__owner">
          {onEdit && (
            <button
              type="button"
              className="post-actions__btn"
              aria-label="Modifier ce post"
              disabled={busy}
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
              disabled={busy}
              onClick={onDelete}
            >
              <TrashIcon />
            </button>
          )}
        </span>
      )}
    </div>
  );
}
