import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Field } from "../components/Field";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { RegisterSchema } from "../schemas/auth";
import type { RegisterErrors, RegisterInput } from "../schemas/auth";
import "./AuthPages.css";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState<RegisterInput>({
    username: "",
    displayName: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({}); // erreurs client, par champ
  const [serverError, setServerError] = useState<string | null>(null); // 400, 409…
  const [pending, setPending] = useState(false);

  function update(field: keyof RegisterInput, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // l'erreur du champ s'efface dès qu'on le corrige
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const res = RegisterSchema.safeParse(values);
    if (!res.success) {
      // une erreur par champ : la première trouvée pour chacun
      const errors: RegisterErrors = {};
      for (const issue of res.error.issues) {
        const field = issue.path[0] as keyof RegisterInput;
        errors[field] ??= issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      await register(res.data.username, res.data.password, res.data.displayName);
      navigate("/feed", { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  }

  return (
    <Layout header={<Header />}>
      <section className="auth-card" aria-labelledby="register-title">
        <h2 id="register-title" className="auth-card__title">
          Créer un compte
        </h2>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <Field
            id="register-username"
            label="Identifiant"
            hint="3 à 20 caractères : lettres, chiffres et _"
            error={fieldErrors.username}
          >
            <input
              id="register-username"
              className="auth-form__input"
              type="text"
              autoComplete="username"
              value={values.username}
              onChange={(e) => update("username", e.target.value)}
              aria-invalid={fieldErrors.username !== undefined}
              aria-describedby={fieldErrors.username ? "register-username-error" : undefined}
            />
          </Field>
          <Field
            id="register-displayName"
            label="Nom affiché"
            hint="1 à 40 caractères"
            error={fieldErrors.displayName}
          >
            <input
              id="register-displayName"
              className="auth-form__input"
              type="text"
              autoComplete="name"
              value={values.displayName}
              onChange={(e) => update("displayName", e.target.value)}
              aria-invalid={fieldErrors.displayName !== undefined}
              aria-describedby={fieldErrors.displayName ? "register-displayName-error" : undefined}
            />
          </Field>
          <Field
            id="register-password"
            label="Mot de passe"
            hint="Au moins 6 caractères"
            error={fieldErrors.password}
          >
            <input
              id="register-password"
              className="auth-form__input"
              type="password"
              autoComplete="new-password"
              value={values.password}
              onChange={(e) => update("password", e.target.value)}
              aria-invalid={fieldErrors.password !== undefined}
              aria-describedby={fieldErrors.password ? "register-password-error" : undefined}
            />
          </Field>
          {serverError && (
            <p className="auth-form__error" role="alert">
              {serverError}
            </p>
          )}
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? "Création…" : "Créer mon compte"}
          </button>
        </form>
        <p className="auth-card__footer">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </section>
    </Layout>
  );
}
