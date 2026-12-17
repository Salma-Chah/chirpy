import type { ReactNode } from "react";
import "./Field.css";

interface FieldProps {
  id: string; // id du champ passé en children, relié au label
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}

// Composant réutilisable : un libellé, n'importe quel champ, une aide et une erreur optionnelles.
export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">{label}</label>
      {children}
      {hint && !error && <p className="field__hint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
