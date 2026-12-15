import { useState } from "react";

function Counter({ value, onInc }: { value: number; onInc: () => void }) {
  return (
    <button type="button" onClick={onInc}>
      {value}
    </button>
  );
}

// 2.8 — État levé dans l'ancêtre commun ; la somme est dérivée
export function CountersWithSum() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  return (
    <>
      <Counter value={a} onInc={() => setA((prev) => prev + 1)} />
      <Counter value={b} onInc={() => setB((prev) => prev + 1)} />
      <p>Somme : {a + b}</p>
    </>
  );
}
