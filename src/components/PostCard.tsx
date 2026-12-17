import { useState } from "react";
import type { FormEvent } from "react";
import { MAX_POST_LENGTH, PostSchema } from "../schemas/post";
import type { Post } from "../types";
import { Field } from "./Field";
import { PostActions } from "./PostActions";
import { PostBody } from "./PostBody";
import { PostHeader } from "./PostHeader";
import "./PostCard.css";

interface PostCardProps {
  post: Post;
  onToggleLike: () => void;
  onToggleFavorite: () => void;
  onUpdate?: (content: string) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function PostCard({
  post,
  onToggleLike,
  onToggleFavorite,
  onUpdate,
  onDelete,
}: PostCardProps) {
  // E2 : l'état d'édition est local à la carte
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // E1 : afficher l'erreur serveur si la suppression est refusée
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function startEditing() {
    setDraft(post.content);
    setEditError(null);
    setDeleteError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraft(post.content);
    setEditError(null);
    setIsEditing(false);
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!onUpdate || isSaving) return;

    const res = PostSchema.safeParse({ content: draft });
    if (!res.success) {
      setEditError(res.error.issues[0]?.message ?? "Erreur");
      return;
    }

    setEditError(null);
    setIsSaving(true);
    try {
      await onUpdate(res.data.content);
      setIsEditing(false);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Impossible de modifier le post");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!onDelete || isDeleting) return;
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await onDelete();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Impossible de supprimer le post");
    } finally {
      setIsDeleting(false);
    }
  }

  const remaining = MAX_POST_LENGTH - draft.length;
  const counterClass =
    remaining < 0 ? "post-form__counter is-over"
    : remaining <= 20 ? "post-form__counter is-warning"
    : "post-form__counter";

  return (
    <article className="post-card">
      <PostHeader author={post.author} createdAt={post.createdAt} />

      {isEditing ? (
        <form className="post-card__edit-form" onSubmit={handleSave} noValidate>
          <Field id={`edit-post-${post.id}`} label="Modifier le post" error={editError}>
            <textarea
              id={`edit-post-${post.id}`}
              className="post-form__input"
              rows={3}
              value={draft}
              disabled={isSaving}
              onChange={(e) => {
                setDraft(e.target.value);
                if (editError) setEditError(null);
              }}
              aria-invalid={editError !== null}
              aria-describedby={editError ? `edit-post-${post.id}-error` : undefined}
            />
          </Field>
          <div className="post-card__edit-footer">
            <span className={counterClass}>
              {remaining}
              <span className="sr-only"> caractères restants</span>
            </span>
            <div className="post-card__edit-actions">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={cancelEditing}
                disabled={isSaving}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={isSaving || draft.trim() === ""}
              >
                {isSaving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <PostBody content={post.content} />
      )}

      {deleteError && (
        <p className="post-card__error" role="alert">
          {deleteError}
        </p>
      )}

      <PostActions
        likes={post.likes}
        comments={post.comments}
        liked={post.likedByMe}
        favorited={Boolean(post.favoritedByMe)}
        onToggleLike={onToggleLike}
        onToggleFavorite={onToggleFavorite}
        onEdit={onUpdate && !isEditing ? startEditing : undefined}
        onDelete={onDelete ? handleDelete : undefined}
        isDeleting={isDeleting}
      />
    </article>
  );
}
