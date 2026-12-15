import { useState } from "react";

// 2.3 — Créer un nouvel objet d'état au lieu de muter la référence existante
export function LikeButton() {
  const [like, setLike] = useState({ count: 0, byMe: false });

  function toggle() {
    setLike((prev) => ({
      byMe: !prev.byMe,
      count: prev.byMe ? prev.count - 1 : prev.count + 1,
    }));
  }

  return (
    <button type="button" aria-pressed={like.byMe} onClick={toggle}>
      {like.byMe ? "♥" : "♡"} {like.count}
    </button>
  );
}
