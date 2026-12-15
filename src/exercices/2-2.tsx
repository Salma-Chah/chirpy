interface TodoItemProps {
  id: string;
  text: string;
  onDelete: (id: string) => void;
}

// 2.2 — Passer une fonction fléchée à onClick au lieu d'appeler onDelete pendant le rendu
export function TodoItem({ id, text, onDelete }: TodoItemProps) {
  return (
    <li>
      {text}
      <button type="button" onClick={() => onDelete(id)}>
        Supprimer
      </button>
    </li>
  );
}
