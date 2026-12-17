import { useState } from "react";
import type { FormEvent } from "react";
import { useDeletePost } from "../hooks/useDeletePost";
import { useEditPost } from "../hooks/useEditPost";
import { useToggleFavorite } from "../hooks/useToggleFavorite";
import { useToggleLike } from "../hooks/useToggleLike";
import { MAX_POST_LENGTH, PostSchema } from "../schemas/post";
import type { Post } from "../types";
import { Field } from "./Field";
import { PostActions } from "./PostActions";
import { PostBody } from "./PostBody";
import { PostHeader } from "./PostHeader";
import "./PostCard.css";

interface PostCardProps {
  post: Post;
  isMine: boolean;
}

export function PostCard({ post, isMine }: PostCardProps) {
  // Chaque carte a ses propres mutations : isPending et error ne concernent qu'elle.
  const toggleLike = useToggleLike();
  const toggleFavorite = useToggleFavorite();
  const deletePost = useDeletePost();
  const editPost = useEditPost();

  // E2 : état local à la carte, il n'intéresse personne d'autre.
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);
  const [validationError, setValidationError] = useState<string | null>(null);

  function startEdit() {
    setDraft(post.content); // pré-rempli avec la version actuelle du serveur
    setValidationError(null);
    editPost.reset();
    setIsEditing(true);
  }

  function cancelEdit() {
    setIsEditing(false); // le texte affiché est toujours post.content : rien à restaurer, aucun appel
  }

  function handleEditSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = PostSchema.safeParse({ content: draft }); // même validation qu'à la création
    if (!res.success) {
      setValidationError(res.error.issues[0]?.message ?? "Erreur");
      return;
    }
    editPost.mutate(
      { postId: post.id, content: res.data.content },
      { onSuccess: () => setIsEditing(false) },
    );
  }

  // Une seule zone d'erreur serveur pour la carte, quelle que soit l'action qui a échoué.
  const serverError =
    deletePost.error ?? toggleLike.error ?? toggleFavorite.error ?? null;
  const editId = `edit-${post.id}`;

  return (
    <article className="post-card" aria-busy={deletePost.isPending}>
      <PostHeader author={post.author} createdAt={post.createdAt} />

      {isEditing ? (
        <form className="post-edit" onSubmit={handleEditSubmit} noValidate>
          <Field
            id={editId}
            label="Modifier le post"
            hint={`${MAX_POST_LENGTH - draft.length} caractères restants`}
            error={validationError ?? editPost.error?.message ?? null}
          >
            <textarea
              id={editId}
              className="post-form__input"
              rows={3}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (validationError) setValidationError(null);
              }}
              aria-invalid={validationError !== null || editPost.error !== null}
              aria-describedby={validationError || editPost.error ? `${editId}-error` : undefined}
              disabled={editPost.isPending}
              autoFocus
            />
          </Field>
          <div className="post-edit__footer">
            <button type="button" className="btn btn--outline btn--sm" onClick={cancelEdit} disabled={editPost.isPending}>
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={editPost.isPending || draft.trim() === ""}
            >
              {editPost.isPending ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      ) : (
        <PostBody content={post.content} />
      )}

      {serverError && (
        <p className="post-card__error" role="alert">
          {serverError.message}
        </p>
      )}

      {!isEditing && (
        <PostActions
          likes={post.likes}
          liked={post.likedByMe}
          favorited={post.favoritedByMe}
          busy={toggleLike.isPending || toggleFavorite.isPending || deletePost.isPending}
          onToggleLike={() => toggleLike.mutate(post.id)}
          onToggleFavorite={() => toggleFavorite.mutate(post.id)}
          // E1/E2 : modifier et supprimer n'existent que sur mes posts
          onEdit={isMine ? startEdit : undefined}
          onDelete={isMine ? () => deletePost.mutate(post.id) : undefined}
        />
      )}
    </article>
  );
}
