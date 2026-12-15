import type { FormEvent } from "react";

// 2.5 — Formulaire non contrôlé avec FormData (préférable ici : rien n'est lu avant la soumission)
export function Form() {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const content = String(data.get("content") ?? "");
    console.log(content);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="ex-2-5-content" className="sr-only">
        Contenu
      </label>
      <input id="ex-2-5-content" name="content" />
      <button type="submit">OK</button>
    </form>
  );
}
