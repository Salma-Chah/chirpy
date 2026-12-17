import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import type { Location } from "react-router";
import { Field } from "../components/Field";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import "./AuthPages.css";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Page demandée avant la redirection par ProtectedRoute (sinon le fil)
  const from = (location.state as { from?: Location } | null)?.from?.pathname ?? "/feed";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      // apiFetch a déjà transformé le 401 en Error("Identifiants invalides")
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  }

  return (
    <Layout header={<Header />}>
      <section className="auth-card" aria-labelledby="login-title">
        <h2 id="login-title" className="auth-card__title">
          Connexion
        </h2>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <Field id="login-username" label="Identifiant">
            <input
              id="login-username"
              className="auth-form__input"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </Field>
          <Field id="login-password" label="Mot de passe">
            <input
              id="login-password"
              className="auth-form__input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>
          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="btn btn--primary"
            disabled={pending || username.trim() === "" || password === ""}
          >
            {pending ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        <p className="auth-card__footer">
          Pas encore de compte ? <Link to="/register" state={location.state}>Créer un compte</Link>
        </p>
      </section>
    </Layout>
  );
}
