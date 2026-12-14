interface ButtonProps {
  label: string;
  variant: "primary" | "danger";
  onClick?: () => void;
}

export function Button({ label, variant, onClick }: ButtonProps) {
  return (
    <button type="button" className={`btn btn--${variant}`} onClick={onClick}>
      {label}
    </button>
  );
}
