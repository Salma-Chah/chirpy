import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { MAX_POST_LENGTH, PostSchema } from "../schemas/post";
import { Field } from "./Field";
import "./NewPostForm.css";

interface NewPostFormProps {
  onCreate: (content: string, onSuccess: () => void) => void;
  isPending?: boolean;
  serverError?: string | null;
}

export function NewPostForm({ onCreate, isPending = false, serverError = null }: NewPostFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Valeurs dérivées : calculées à chaque rendu, pas d'état
  const remaining = MAX_POST_LENGTH - content.length;
  const counterClass =
    remaining < 0 ? "post-form__counter is-over"
    : remaining <= 20 ? "post-form__counter is-warning"
    : "post-form__counter";
  const displayedError = error ?? serverError;

  // C4 : une seule fonction de validation, appelée par le bouton ET par Ctrl+Entrée
  function submit() {
    if (isPending) return;
    const res = PostSchema.safeParse({ content });
    if (!res.success) {
      setError(res.error.issues[0]?.message ?? "Erreur");
      return;
    }
    setError(null);
    onCreate(res.data.content, () => {
      setContent("");
      setError(null);
    });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submit();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit} noValidate>
      <Field
        id="new-post"
        label="Nouveau post"
        hint="Ctrl + Entrée pour publier"
        error={displayedError}
      >
        <textarea
          id="new-post"
          className="post-form__input"
          placeholder="Quoi de neuf ?"
          rows={3}
          value={content}
          disabled={isPending}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          aria-invalid={displayedError !== null}
          aria-describedby={displayedError ? "new-post-error" : undefined}
        />
      </Field>
      <div className="post-form__footer">
        <span className={counterClass}>
          {remaining}
          <span className="sr-only"> caractères restants</span>
        </span>
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isPending || content.trim() === ""}
        >
          {isPending ? "Publication…" : "Poster"}
        </button>
      </div>
    </form>
  );
}
