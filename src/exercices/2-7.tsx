import { useState } from "react";

// 2.7 — Utiliser un identifiant stable (t.id) comme key au lieu de l'index
export function Todos() {
  const [todos, setTodos] = useState([
    { id: "a", text: "Apprendre React" },
    { id: "b", text: "Finir le TP" },
    { id: "c", text: "Se reposer" },
  ]);

  function remove(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>
          <input aria-label={t.text} defaultValue={t.text} />
          <button type="button" onClick={() => remove(t.id)}>
            Supprimer
          </button>
        </li>
      ))}
    </ul>
  );
}
