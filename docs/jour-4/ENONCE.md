# TP Jour 4 — Chirpy : pages et authentification

> Cours React JS — M2 MBDS · Module 5

À la fin de ce TP, vous savez :

- découper une application en **pages** avec React Router ;
- partager l'utilisateur connecté avec un **contexte** et un `useReducer` ;
- **protéger** des routes et revenir à la page demandée après la connexion.

Objectif de fin de journée : **Chirpy a 4 pages (`/feed`, `/login`, `/register`, `/profile/:username`). On s'y connecte pour de vrai : plus de token copié à la main. Après F5, on reste connecté.**

| Partie | Contenu | Mode | Durée indicative |
| --- | --- | --- | --- |
| 1 | Installer le routeur, adapter le client API | Guidé, pas à pas | 15 min |
| 2 | `AuthProvider` | Guidé, solution repliée | 35 min |
| 3 | Routes, `ProtectedRoute`, pages fil et connexion | Guidé, code fourni | 40 min |
| 4 | Inscription, profil, finitions | **En autonomie**, sans solution | le reste du temps |
| Bonus | Déconnexion sur 401, liens actifs, page 404 | Libre | si vous êtes en avance |

---

## Partie 1 — Préparer le terrain

### 1.1 Partir d'un jour 3 propre

```bash
cd chirpy
git status        # rien en attente ?
npm run build     # doit passer
git tag jour-3
git push --tags
```

Si votre jour 3 n'est pas terminé, comparez-le à la **correction du jour 3** et reprenez ce qui manque. Le backend du jour 3 doit tourner dans un autre terminal (`DELAY_MS=400 npm run dev`).

### 1.2 Installer React Router

```bash
npm install react-router
```

- Le paquet s'appelle **`react-router`**. `react-router-dom` n'existe plus depuis la version 8 : tous les imports (`BrowserRouter`, `Link`, `useNavigate`…) viennent de `react-router`.
- React Router 8 demande Node **22.22 ou plus** (`node -v`).

### 1.3 Les routes d'authentification du backend

Elles sont dans `src/routes/auth.ts` du backend :

| Route | Corps | Réponse |
| --- | --- | --- |
| `POST /auth/login` | `{ username, password }` | `200 { token, user }` · `401 Identifiants invalides` |
| `POST /auth/register` | `{ username, password, displayName }` | `201 { token, user }` · `400` (validation) · `409 Nom d'utilisateur déjà pris` |
| `GET /auth/me` | — (token dans l'en-tête) | `200 user` · `401` |

Le token est valable 7 jours. Rappel du jour 3 : **à chaque redémarrage du backend**, les utilisateurs sont recréés avec de nouveaux identifiants, et les anciens tokens ne valent plus rien. Ce n'est plus un problème : après ce TP, un token refusé renvoie simplement vers `/login`.

### 1.4 Le token passe dans `localStorage`

Fini `VITE_DEV_TOKEN`. Le token est écrit dans `localStorage` à la connexion, et `apiFetch` le lit à **chaque** appel.

1. Dans `.env.local`, supprimez la ligne `VITE_DEV_TOKEN=…`. Gardez `VITE_API_URL`.
2. Dans `src/env.d.ts`, supprimez `VITE_DEV_TOKEN`.
3. Dans `src/api/client.ts` :

```ts
const API_URL = import.meta.env.VITE_API_URL;
export const TOKEN_KEY = "chirpy.token";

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
    const body: { error?: string } = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res;
}
```

4. Relancez `npm run dev` (Vite ne relit `.env.local` qu'au démarrage).

Pour l'instant, plus personne n'est connecté : le fil s'affiche, mais créer un post renvoie « Authentification requise ». C'est normal, la partie 2 répare ça.

```bash
git add . && git commit -m "chore: react-router, token dans localStorage"
```

---

## Partie 2 — `AuthProvider`

L'utilisateur connecté intéresse beaucoup de composants : l'en-tête, le fil (quels posts sont les miens ?), les routes protégées, la page de connexion. On le met dans un **contexte**.

### 2.1 Le contexte et le hook

Créez `src/context/AuthContext.ts` (un `.ts`, pas de JSX ici) :

```ts
import { createContext, useContext } from "react";
import type { User } from "../types";

export type AuthState =
  | { status: "loading" } // un token existe, on vérifie auprès du serveur
  | { status: "anon" }
  | { status: "authed"; user: User };

export type AuthAction = { type: "login"; user: User } | { type: "logout" };

export interface AuthValue {
  status: AuthState["status"];
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
```

- Le contexte vaut `null` par défaut : `useAuth` lève une erreur claire si on l'appelle hors du `Provider`, au lieu de laisser passer un `undefined`.
- Le provider va dans un **autre fichier** : un fichier `.tsx` qui exporte à la fois un composant et un hook casse le rechargement à chaud de Vite (Oxlint vous le signale).
- Le token n'est pas dans l'état : il vit dans `localStorage`, et `apiFetch` l'y lit.

### 2.2 Pourquoi trois états et pas deux ?

Au chargement de la page (F5), on trouve un token dans `localStorage`. Est-il encore valide ? Seul le serveur le sait, et sa réponse prend du temps (400 ms avec `DELAY_MS`).

- Avec seulement `anon` / `authed`, on démarrerait en `anon` et `ProtectedRoute` enverrait vers `/login`… alors que l'utilisateur est connecté.
- Avec `loading`, on attend la réponse de `/auth/me` avant de décider.

### 2.3 Le provider

Créez `src/context/AuthProvider.tsx` et complétez :

```tsx
import { useEffect, useReducer } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch, TOKEN_KEY } from "../api/client";
import type { User } from "../types";
import { AuthContext } from "./AuthContext";
import type { AuthAction, AuthState } from "./AuthContext";

function authReducer(state: AuthState, action: AuthAction): AuthState {
  // TODO : "login" → authed avec l'utilisateur ; "logout" → anon
}

function initAuth(): AuthState {
  // TODO : un token dans localStorage → loading ; sinon → anon
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, undefined, initAuth);
  const queryClient = useQueryClient();

  // TODO : au montage, s'il y a un token, GET /auth/me
  //        succès → dispatch login ; échec → effacer le token, dispatch logout
  //        (AbortController + AbortError ignorée, comme au jour 3)

  async function login(username: string, password: string) {
    // TODO : POST /auth/login, stocker le token, vider le cache, dispatch login
  }

  async function register(username: string, password: string, displayName: string) {
    // TODO : idem avec POST /auth/register
  }

  function logout() {
    // TODO : effacer le token, vider le cache, dispatch logout
  }

  const user = state.status === "authed" ? state.user : null;
  return (
    <AuthContext.Provider value={{ status: state.status, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
```

Points d'attention :

- **`login` ne vérifie pas `res.ok`** : `apiFetch` lève déjà une erreur avec le message du serveur (« Identifiants invalides »). La page de connexion l'attrapera.
- **Vider le cache** avec `queryClient.clear()` à la connexion et à la déconnexion. Les posts en cache contiennent `likedByMe` : calculé pour l'utilisateur **précédent**. Sans ça, bob voit les likes d'alice jusqu'au prochain rechargement.
- **Le token et l'état changent toujours ensemble** : jamais l'un sans l'autre.

<details>
<summary>Indice — <code>login</code> et <code>register</code> se ressemblent beaucoup</summary>

Les deux appellent une route en `POST`, reçoivent `{ token, user }` et font exactement la même chose ensuite. Écrivez une fonction `authenticate(path, body)` et appelez-la deux fois.

</details>

<details>
<summary>Solution</summary>

```tsx
function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "login":
      return { status: "authed", user: action.user };
    case "logout":
      return { status: "anon" };
  }
}

function initAuth(): AuthState {
  return localStorage.getItem(TOKEN_KEY) ? { status: "loading" } : { status: "anon" };
}

interface AuthResponse {
  token: string;
  user: User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, undefined, initAuth);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    const ctrl = new AbortController();
    apiFetch("/auth/me", { signal: ctrl.signal })
      .then((res) => res.json())
      .then((user: User) => dispatch({ type: "login", user }))
      .catch((err: Error) => {
        if (err.name === "AbortError") return;
        localStorage.removeItem(TOKEN_KEY); // token refusé ou expiré
        dispatch({ type: "logout" });
      });
    return () => ctrl.abort();
  }, []);

  async function authenticate(path: string, body: object) {
    const res = await apiFetch(path, { method: "POST", body: JSON.stringify(body) });
    const { token, user } = (await res.json()) as AuthResponse;
    localStorage.setItem(TOKEN_KEY, token);
    queryClient.clear();
    dispatch({ type: "login", user });
  }

  async function login(username: string, password: string) {
    await authenticate("/auth/login", { username, password });
  }

  async function register(username: string, password: string, displayName: string) {
    await authenticate("/auth/register", { username, password, displayName });
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    queryClient.clear();
    dispatch({ type: "logout" });
  }

  // … return inchangé
}
```

`useReducer(authReducer, undefined, initAuth)` : le troisième argument est une fonction d'initialisation, appelée **une seule fois**. `useReducer(authReducer, initAuth())` marcherait aussi, mais relirait `localStorage` à chaque rendu.

</details>

```bash
git add . && git commit -m "feat: AuthProvider"
```

---

## Partie 3 — Routes et pages

### 3.1 L'ordre des providers

```text
QueryClientProvider        ← main.tsx (jour 3)
└── BrowserRouter          ← App.tsx
    └── AuthProvider       ← utilise useQueryClient : doit être sous QueryClientProvider
        └── Routes         ← les pages utilisent useAuth : elles doivent être sous AuthProvider
```

### 3.2 `App.tsx` devient un routeur

Le contenu actuel de `App.tsx` (le fil) part dans une page. **Déplacez** `src/App.tsx` vers `src/pages/FeedPage.tsx`, renommez la fonction en `export function FeedPage()`, et corrigez les imports (`./` devient `../`).

Puis écrivez le nouveau `src/App.tsx` :

```tsx
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthProvider";
import { FeedPage } from "./pages/FeedPage";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/feed" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/feed"
            element={
              <ProtectedRoute>
                <FeedPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:username"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

Pour que ça compile tout de suite, créez `RegisterPage` et `ProfilePage` en version minimale (`return <p>À venir</p>;`). Vous les écrirez en partie 4.

### 3.3 `ProtectedRoute`

`src/components/ProtectedRoute.tsx` :

```tsx
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <p className="feed-status">Vérification de la session…</p>;
  if (status === "anon") {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}
```

- `loading` : on attend, sans rediriger ni afficher la page.
- `state={{ from: location }}` : on mémorise la page demandée, pour y revenir après la connexion.
- `replace` : `/feed` ne reste pas dans l'historique. Sinon, le bouton Retour depuis `/login` renverrait sur `/feed`… qui renverrait sur `/login`.

### 3.4 `FeedPage` : plus de `useMe`

Au jour 3, `useMe` demandait au serveur qui porte le token. Le contexte le sait maintenant :

```tsx
const { user: me } = useAuth();
```

Supprimez `src/hooks/useMe.ts` et le bandeau « Token de développement refusé » : ils n'ont plus de raison d'être.

### 3.5 `Header` et `Layout`

Toutes les pages ont l'en-tête, mais seul le fil a une barre latérale.

- Dans `Layout`, rendez `sidebar` **optionnel** (`sidebar?: ReactNode`) et n'affichez l'`<aside>` que s'il est fourni.
- Chaque page s'enveloppe dans `<Layout header={<Header />}>`.
- `Header` ne reçoit plus de props : il lit `useAuth()` lui-même. Le compteur « Vous suivez N comptes » quitte l'en-tête (il concerne le fil, déplacez-le où vous voulez dans `FeedPage`).

```tsx
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import "./Header.css";

export function Header() {
  const { user, logout } = useAuth();
  return (
    <div className="header">
      <Link to="/feed" className="header__logo" aria-label="Chirpy, accueil">C</Link>
      <h1 className="header__title">Chirpy</h1>
      <nav className="header__nav">
        {user ? (
          <>
            <Link to={`/profile/${user.username}`}>@{user.username}</Link>
            <button type="button" className="btn btn--outline btn--sm" onClick={logout}>
              Déconnexion
            </button>
          </>
        ) : (
          <Link to="/login">Connexion</Link>
        )}
      </nav>
    </div>
  );
}
```

`logout` n'a pas besoin de naviguer : l'état passe à `anon`, `ProtectedRoute` redirige tout seul vers `/login`. Ajoutez le style de `.header__nav` dans `Header.css` (poussé à droite, espacement entre les éléments).

### 3.6 `LoginPage`

`src/pages/LoginPage.tsx`. La logique est fournie ; le formulaire est à vous :

```tsx
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import type { Location } from "react-router";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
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
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  }

  return (
    <Layout header={<Header />}>
      {/* TODO : formulaire contrôlé, 2 champs avec <Field> (jour 2),
          bouton désactivé pendant l'envoi, erreur affichée */}
      <p>
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </Layout>
  );
}
```

- `Location` s'importe de `react-router` (le type `Location` global du navigateur est un autre objet).
- Ajoutez `autoComplete="username"` et `autoComplete="current-password"` : le gestionnaire de mots de passe du navigateur s'en sert.
- Pas de `<form action>` ni de `method` : c'est `handleSubmit` qui envoie.

### ✅ Point de contrôle

- `/feed` sans être connecté → `/login`.
- `alice` / `mauvais` → « Identifiants invalides », on reste sur `/login`.
- `alice` / `alice123` → `/feed`, l'en-tête affiche `@alice`, les boutons Modifier/Supprimer sont sur ses posts.
- F5 sur `/feed` → « Vérification de la session… » un instant, puis le fil. Pas de passage par `/login`.
- Déconnexion → `/login`. Connexion en `bob` / `bob123` → les cœurs pleins ne sont plus les mêmes (le cache a été vidé).
- `/profile/bob` sans être connecté → `/login` → après connexion, retour sur `/profile/bob`.

```bash
git add . && git commit -m "feat: routes, ProtectedRoute, connexion"
```

---

## Partie 4 — En autonomie

**Pas de squelette, pas de solution.** Réutilisez ce que vous avez : `Field`, Zod, `useAuth`, `usePosts`, `PostCard`.

### E1 — `RegisterPage`

- Trois champs : identifiant, nom affiché, mot de passe. Lien « Déjà un compte ? Se connecter ».
- Validation **côté client** avec un schéma Zod qui reprend les règles du backend (voir `registerSchema` dans `src/routes/auth.ts`) : identifiant de 3 à 20 caractères, lettres, chiffres et `_` ; mot de passe d'au moins 6 caractères ; nom affiché de 1 à 40 caractères. Une erreur par champ, sous le champ concerné.
- Les erreurs **serveur** s'affichent aussi : essayez de créer un compte `alice` (409 « Nom d'utilisateur déjà pris »).
- Après l'inscription, on est connecté et on arrive sur `/feed`.

Pourquoi valider deux fois ? Côté client pour le confort (réponse immédiate), côté serveur pour la sécurité (on peut appeler l'API sans passer par votre formulaire).

### E2 — `ProfilePage`

- L'URL donne le nom d'utilisateur : `useParams()`. Attention, son type est `string | undefined`.
- Le backend ne sait chercher un utilisateur que par identifiant (`GET /users/:id`), pas par nom. **Version attendue** : reprenez `usePosts()` et filtrez les posts dont `author.username` correspond. Le nom affiché et la bio se lisent sur l'auteur du premier post.
- Pas de post pour ce nom ? Affichez `@username` et « Aucun post pour l'instant », pas un écran vide.
- Le nombre de posts et le total de likes reçus sont des valeurs **dérivées**.
- Dans `PostHeader`, le nom de l'auteur devient un `<Link>` vers son profil.
- Un post créé depuis le fil apparaît sur votre profil sans recharger la page. Pourquoi ? (Indice : quelle query les deux pages lisent-elles ?)

### E3 — Finitions

- Un utilisateur **déjà connecté** qui ouvre `/login` ou `/register` est renvoyé vers `/feed`.
- Dans « Qui suivre », le nom de chaque utilisateur mène à son profil.

---

## Bonus

1. **Déconnexion automatique sur 401.** Si le backend renvoie `401` pendant la session (token expiré, backend redémarré), on doit repasser en `anon`. `apiFetch` ne connaît pas React : il **signale** avec `window.dispatchEvent(new Event("chirpy:logout"))`, et `AuthProvider` **écoute** dans un `useEffect` (avec son cleanup). Attention : `POST /auth/login` répond aussi 401 sur un mauvais mot de passe. Ne signalez que si un token a été envoyé.
2. **Liens actifs.** Remplacez les `Link` de l'en-tête par des `NavLink` : la classe `active` est posée sur le lien de la page courante. Stylez-la.
3. **Page 404.** Une route `path="*"` affiche « Page introuvable » et un lien vers le fil.

---

## Avant de rendre

- [ ] `npm run build` et `npm run lint` passent.
- [ ] Aucun `any`. Plus aucune trace de `VITE_DEV_TOKEN` (`grep -r DEV_TOKEN src` ne trouve rien).
- [ ] Tous les imports de routage viennent de `react-router`.
- [ ] Le token n'est lu et écrit qu'à deux endroits : `api/client.ts` et `AuthProvider`.
- [ ] Les 6 vérifications du point de contrôle de la partie 3 passent.
- [ ] Inscription d'un nouveau compte → `/feed` ; erreurs client et serveur affichées.
- [ ] Un post créé apparaît sur `/profile/<votre nom>`.
- [ ] Commits réguliers, poussés sur GitHub.

Rendu : la branche `main` de votre dépôt `chirpy`, au plus tard le **vendredi 18 décembre 2026 à 23h59**.

---

## Pièges fréquents

| Symptôme | Cause probable |
| --- | --- |
| `Failed to resolve import "react-router-dom"` | Ancienne documentation : depuis la v8, tout vient de `react-router`. |
| F5 sur `/feed` renvoie vers `/login` | Pas d'état `loading` : `ProtectedRoute` décide avant la réponse de `/auth/me`. |
| Redirection en boucle | `/login` est entourée de `ProtectedRoute`. Elle doit rester publique. |
| `useAuth doit être utilisé dans <AuthProvider>` | Le composant est rendu hors de `<AuthProvider>` (par exemple un `Header` placé au-dessus de lui dans `App`). |
| `No QueryClient set` au démarrage | `AuthProvider` appelle `useQueryClient` : il doit être **sous** `QueryClientProvider`. |
| Erreur « `useNavigate()` … only in the context of a `<Router>` » | Le composant est rendu hors de `<BrowserRouter>`. |
| Après connexion en bob, les likes d'alice s'affichent | `queryClient.clear()` oublié dans `login` / `logout`. |
| Connecté, mais créer un post répond 401 | `apiFetch` lit le token une seule fois (constante en haut du fichier) au lieu de le relire à chaque appel. |
| Après F5, renvoyé vers `/login` alors que tout marchait | Si le backend vient de redémarrer, c'est normal : votre token ne correspond plus à personne, reconnectez-vous. Sinon, voir la ligne « pas d'état `loading` ». |
| Retour arrière depuis `/login` renvoie sur `/login` | `replace` oublié sur `<Navigate>` ou sur `navigate(from)`. |
