const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
export const TOKEN_KEY = "chirpy.token";
export const LOGOUT_EVENT = "chirpy:logout";

// Le seul endroit du projet qui appelle fetch.
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem(TOKEN_KEY); // lu à chaque appel, pas une fois au chargement
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    // Bonus 1 : un 401 alors qu'un token a été envoyé = session expirée.
    // apiFetch ne connaît pas React : il signale, AuthProvider écoute.
    // (Un 401 sans token, ex. mauvais mot de passe sur /auth/login, ne déconnecte personne.)
    if (res.status === 401 && token && token === localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    // fetch ne lève pas d'erreur sur un 4xx/5xx : on le fait ici, avec le message du backend.
    const body: { error?: string } = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res;
}
