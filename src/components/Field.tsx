import type { ReactNode } from "react";
import "./Field.css";

interface FieldProps {
  label: string;
  htmlFor?: string;
  labelHidden?: boolean;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}

export function Field({
  label,
  htmlFor,
  labelHidden = false,
  hint,
  error,
  children,
}: FieldProps) {
  return (
    <div className="field">
      <label
        htmlFor={htmlFor}
        className={labelHidden ? "sr-only" : "field__label"}
      >
        {label}
      </label>
      {children}
      {hint && <p className="field__hint">{hint}</p>}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
