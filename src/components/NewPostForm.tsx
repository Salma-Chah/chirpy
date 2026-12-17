import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { MAX_POST_LENGTH, PostSchema } from "../schemas/post";
import { Field } from "./Field";
import "./NewPostForm.css";

interface NewPostFormProps {
  // Jour 3 : la création part au serveur. La promesse dit si elle a réussi.
  onCreate: (content: string) => Promise<unknown>;
  pending: boolean;
  serverError?: string | null;
}

export function NewPostForm({ onCreate, pending, serverError }: NewPostFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Valeurs dérivées : calculées à chaque rendu, pas d'état
  const remaining = MAX_POST_LENGTH - content.length;
  const counterClass =
    remaining < 0 ? "post-form__counter is-over"
    : remaining <= 20 ? "post-form__counter is-warning"
    : "post-form__counter";

  // C4 : une seule fonction de validation, appelée par le bouton ET par Ctrl+Entrée
  function submit() {
    const res = PostSchema.safeParse({ content });
    if (!res.success) {
      setError(res.error.issues[0]?.message ?? "Erreur");
      return;
    }
    if (pending) return; // Ctrl+Entrée pendant l'envoi : pas de doublon
    setError(null);
    onCreate(res.data.content)
      .then(() => setContent("")) // on ne vide qu'en cas de succès : rien n'est perdu sinon
      .catch(() => {}); // l'erreur est affichée via serverError
  }

  const shownError = error ?? serverError ?? null;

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
      <Field id="new-post" label="Nouveau post" hint="Ctrl + Entrée pour publier" error={shownError}>
        <textarea
          id="new-post"
          className="post-form__input"
          placeholder="Quoi de neuf ?"
          rows={3}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          aria-invalid={shownError !== null}
          aria-describedby={shownError ? "new-post-error" : undefined}
        />
      </Field>
      <div className="post-form__footer">
        <span className={counterClass}>
          {remaining}
          <span className="sr-only"> caractères restants</span>
        </span>
        <button type="submit" className="btn btn--primary" disabled={pending || content.trim() === ""}>
          {pending ? "Envoi…" : "Poster"}
        </button>
      </div>
    </form>
  );
}
