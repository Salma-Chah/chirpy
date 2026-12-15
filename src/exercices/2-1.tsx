import { useState } from "react";

// 2.1 — Le compteur qui ne compte pas : utiliser le setter fonctionnel setCount(prev => prev + 1)
export function Counter() {
  const [count, setCount] = useState(0);

  function addThree() {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  }

  return (
    <button type="button" onClick={addThree}>
      +3 ({count})
    </button>
  );
}
