# TP Jour 3 — Chirpy : branchement au backend réel

> Cours React JS — M2 MBDS · Module 4

À la fin de ce TP, vous savez :

- charger des données avec `useEffect` + `fetch`, en gérant chargement, erreur et annulation ;
- remplacer ce code par **TanStack Query** : cache, mutation, invalidation ;
- centraliser les appels HTTP dans un client API typé.

Objectif de fin de journée : **le fil vient du vrai backend. Un post créé ou liké est enregistré côté serveur et reste là après un rechargement (F5).**

On avance en deux temps : une **v1 à la main** (vous allez souffrir un peu, c'est voulu), puis une **v2 avec TanStack Query** (vous allez apprécier).

| Partie | Contenu | Mode | Durée indicative |
| --- | --- | --- | --- |
| 1 | Lancer le backend, configurer le projet | Guidé, pas à pas | 20 min |
| 2 | v1 : `usePosts` avec `useEffect` | Guidé, solution repliée | 30 min |
| 3 | v2 : TanStack Query | Guidé, code fourni | 45 min |
| 4 | Supprimer, éditer, favoris | **En autonomie**, sans solution | le reste du temps |
| Bonus | Mise à jour optimiste, pagination, préparation du jour 4 | Libre | si vous êtes en avance |

---

## Partie 1 — Préparer le terrain

### 1.1 Partir d'un jour 2 propre

```bash
cd chirpy
git status        # rien en attente ?
npm run build     # doit passer
git tag jour-2
git push --tags
```

Si votre jour 2 n'est pas terminé, comparez-le à la **correction du jour 2** et reprenez ce qui manque.

### 1.2 Récupérer et lancer le backend

Le backend est un projet séparé : clonez-le **à côté** de votre dépôt `chirpy`, pas dedans.

```bash
cd ..                                   # le dossier qui contient chirpy/
git clone [URL du dépôt du backend] chirpy-backend
cd chirpy-backend
npm install
DELAY_MS=400 npm run dev
```

- Sous Windows (PowerShell) : `$env:DELAY_MS=400; npm run dev`.
- Laissez ce terminal ouvert pendant tout le TP. Le frontend tourne dans un autre terminal.
- `DELAY_MS=400` ralentit **volontairement** chaque réponse de 400 ms : vous verrez vos états de chargement.

Test rapide, dans un troisième terminal :

```bash
curl http://localhost:3001/posts
```

Vous devez voir les 15 posts du seed, au format JSON. (Sous Windows PowerShell, écrivez `curl.exe`.)

### 1.3 Aligner vos types sur l'API

Jusqu'ici, vos types `User` et `Post` décrivaient vos données en dur. **Désormais, la source de vérité est le backend.**

1. Dans la réponse de `curl`, regardez un post : quels champs, quels noms, quels types ? L'auteur est-il un objet ou un identifiant ? Y a-t-il un champ pour le like de l'utilisateur connecté ?
2. Mettez `src/types/index.ts` en accord avec ce que renvoie l'API.
3. `npm run build` : TypeScript vous montre chaque composant à adapter.

Gardez `src/data/seed.ts` pour l'instant ; il disparaîtra à la fin de la partie 3.

### 1.4 Obtenir un token de développement

L'authentification arrive au jour 4. Pour aujourd'hui, on se connecte une fois « à la main » comme alice, et on réutilise son token :

```bash
curl -s -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"alice123"}'
```

La réponse contient un champ `"token"`. Copiez sa valeur (une longue chaîne qui commence par `eyJ`).

### 1.5 Les variables d'environnement

Créez le fichier `.env.local` à la racine du projet `chirpy` (à côté de `package.json`) :

```
VITE_API_URL=http://localhost:3001
VITE_DEV_TOKEN=eyJhbGciOi...
```

- Seules les variables qui commencent par `VITE_` sont visibles dans le code du navigateur.
- `.env.local` est déjà ignoré par Git (règle `*.local` du `.gitignore`) : votre token ne sera pas commité.
- Vite ne lit ces fichiers qu'au démarrage : **arrêtez et relancez `npm run dev`**.

Typez ces variables, sinon `import.meta.env.VITE_API_URL` est de type `any`. Créez `src/env.d.ts` :

```ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_DEV_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### 1.6 Le client API

Tous les appels HTTP passent par une seule fonction. Créez `src/api/client.ts` :

```ts
const API_URL = import.meta.env.VITE_API_URL;
const DEV_TOKEN = import.meta.env.VITE_DEV_TOKEN; // temporaire : remplacé au jour 4

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(DEV_TOKEN ? { Authorization: `Bearer ${DEV_TOKEN}` } : {}),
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

Deux choix à remarquer :

- **Un seul endroit** pour l'URL du backend et le token. Demain, on y gérera les erreurs 401.
- `fetch` ne lève **pas** d'erreur sur un 404 ou un 500 : seulement si le réseau tombe. `apiFetch` transforme toute réponse `!res.ok` en erreur, avec le message du backend s'il y en a un. Le reste du code n'a plus à vérifier `res.ok`.

```bash
git add . && git commit -m "chore: client API et variables d'environnement"
```

---

## Partie 2 — v1 : `usePosts` à la main

### 2.1 Écrire le hook

Créez `src/hooks/usePosts.ts` et complétez :

```ts
import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

export function usePosts(): { posts: Post[]; loading: boolean; error: Error | null } {
  // TODO : trois états — posts, loading (true au départ), error
  // TODO : un useEffect qui charge /posts une seule fois
  // TODO : un AbortController, annulé dans le cleanup
  // TODO : retourner { posts, loading, error }
}
```

Indices, à lire si vous bloquez :

<details>
<summary>Indice 1 — la requête est envoyée deux fois</summary>

C'est normal en développement : `StrictMode` monte, démonte puis remonte chaque composant pour vérifier vos cleanups. Dans l'onglet Réseau, la première requête doit apparaître comme **annulée**. Si elle ne l'est pas, votre cleanup n'appelle pas `ctrl.abort()`.

</details>

<details>
<summary>Indice 2 — une « erreur » apparaît alors que tout va bien</summary>

Annuler une requête la fait échouer avec une erreur nommée `AbortError`. Ce n'est pas une vraie erreur : ignorez-la (`if (err.name !== "AbortError") setError(err)`).

</details>

<details>
<summary>Indice 3 — le fil s'affiche vide une fraction de seconde</summary>

Le `finally` de la requête **annulée** passe `loading` à `false` alors que la seconde requête n'est pas finie. Ne changez `loading` que si la requête n'a pas été annulée : `if (!ctrl.signal.aborted) setLoading(false)`.

</details>

<details>
<summary>Solution v1</summary>

```ts
export function usePosts(): { posts: Post[]; loading: boolean; error: Error | null } {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    apiFetch("/posts", { signal: ctrl.signal })
      .then((res) => res.json())
      .then((data: Post[]) => setPosts(data))
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, []);

  return { posts, loading, error };
}
```

</details>

### 2.2 L'utiliser dans `App`

```tsx
const { posts, loading, error } = usePosts();

if (loading) return <p>Chargement…</p>;
if (error) return <p role="alert">Erreur : {error.message}</p>;
// puis passer posts à <Feed>
```

Les fonctions de création et de like du jour 2 modifient un état local qui n'existe plus : laissez-les de côté pour l'instant, la partie 3 les remplace.

### ✅ Point de contrôle v1

- Au chargement, « Chargement… » s'affiche environ 400 ms, puis le fil.
- Arrêtez le backend (`Ctrl+C`) et rechargez : un message d'erreur, pas un écran blanc.
- Dans l'onglet Réseau, une requête annulée et une requête réussie.

```bash
git add . && git commit -m "feat: usePosts v1 avec useEffect"
```

Notez ce qui vous manque déjà : recharger le fil après une création, partager les données entre composants, réessayer après une erreur réseau… C'est le travail de la v2.

---

## Partie 3 — v2 : TanStack Query

### 3.1 Installer et brancher

```bash
npm install @tanstack/react-query
npm install --save-dev @tanstack/react-query-devtools
```

Dans `src/main.tsx` :

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
);
```

Les devtools apparaissent en bas de la page, en développement seulement : ouvrez-les, vous y voyez la query `["posts"]` et son état.

### 3.2 Réécrire `usePosts`

Remplacez tout le contenu de `src/hooks/usePosts.ts` :

```ts
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

export function usePosts() {
  return useQuery({
    queryKey: ["posts"],
    queryFn: async ({ signal }): Promise<Post[]> => {
      const res = await apiFetch("/posts", { signal });
      return res.json();
    },
  });
}
```

Comparez avec la v1 : plus d'état, plus d'effet, plus d'`AbortController`. Le `signal` est fourni par TanStack Query, qui annule pour vous.

### 3.3 Créer un post

`src/hooks/useCreatePost.ts` :

```ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Post } from "../types";

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (content: string): Promise<Post> => {
      const res = await apiFetch("/posts", {
        method: "POST",
        body: JSON.stringify({ content }),
      });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
```

`invalidateQueries` marque `["posts"]` comme périmée : TanStack Query la recharge, et tout composant qui l'affiche se met à jour.

### 3.4 Liker un post

Écrivez vous-même `src/hooks/useToggleLike.ts`, sur le modèle de `useCreatePost` :

- la route est `POST /posts/:id/like` ;
- `mutationFn` reçoit l'identifiant du post ;
- après succès, invalidez `["posts"]`.

### 3.5 Adapter `App`

```tsx
const { data: posts = [], isPending, error } = usePosts();
const createPost = useCreatePost();
const toggleLike = useToggleLike();

// Plus de setPosts local : le serveur est la source de vérité.
// handleCreate     = (content) => createPost.mutate(content)
// handleToggleLike = (postId)  => toggleLike.mutate(postId)
```

- Vos recherche, tri et abonnements du jour 2 continuent de fonctionner : ils travaillent sur `posts`, qui vient maintenant du serveur.
- Pendant la création, désactivez le bouton « Poster » avec `createPost.isPending`.
- Si la création échoue, affichez `createPost.error?.message` (le `Field` du jour 2 sait le faire).
- Supprimez `src/data/seed.ts` s'il n'est plus importé nulle part.

### ✅ Point de contrôle v2

- Le fil s'affiche comme en v1.
- Un post créé apparaît dans le fil, et il est toujours là après F5.
- Un like change le compteur, et il est toujours là après F5.
- Dans les devtools, `["posts"]` repasse en chargement après chaque création ou like.

```bash
git add . && git commit -m "feat: TanStack Query (lecture, création, like)"
```

---

## Partie 4 — En autonomie

**Pas de squelette, pas de solution.** Toutes ces fonctions doivent être **synchronisées avec le backend** : après un rechargement, le résultat est toujours là.

Avant de coder, consultez le README du backend pour connaître les routes disponibles, leur méthode et le corps attendu. Les routes ci-dessous sont indicatives : **[à vérifier dans le backend]**.

### E1 — Supprimer un post

Route indicative : `DELETE /posts/:id`.

Critères :

- Un hook `useDeletePost`, sur le modèle de `useCreatePost`.
- Le bouton n'apparaît que sur les posts de l'utilisateur connecté (alice, pour aujourd'hui).
- Si le serveur refuse (403, 404…), le message d'erreur s'affiche ; rien ne disparaît en silence.

### E2 — Éditer un post

Route indicative : `PATCH /posts/:id` avec `{ content }`.

Critères :

- Un bouton « Modifier » passe la carte en mode édition : une zone de texte **contrôlée**, pré-remplie, avec « Enregistrer » et « Annuler ».
- L'état « en cours d'édition » est **local à la carte** : il n'intéresse qu'elle.
- La même validation que la création : réutilisez `PostSchema`.
- « Annuler » rend le texte d'origine, sans appel au serveur.

### E3 — Mettre un post en favori

Route indicative : **[à vérifier dans le backend]**.

Critères :

- Un bouton bascule avec `aria-pressed`, comme le like.
- Un filtre « Favoris » à côté de « Récents » et « Populaires » n'affiche que les favoris. Le filtre est une valeur **dérivée** des données du serveur.

---

## Bonus

1. **Mise à jour optimiste du like** : le compteur change **avant** la réponse du serveur, et revient en arrière si elle échoue. Voir `useMutation({ onMutate, onError, onSettled })`, `queryClient.setQueryData` et `queryClient.cancelQueries` dans la documentation de TanStack Query.
2. **Pagination infinie** : si le backend accepte `?limit=10&offset=N` (ou si vous l'ajoutez), chargez le fil par pages avec `useInfiniteQuery` et un bouton « Charger plus ».
3. **Préparer le jour 4** : remplacez `VITE_DEV_TOKEN` par un petit module `src/api/auth.ts` qui lit le token dans `localStorage` (clé `chirpy.token`). `apiFetch` l'utilise ; la page de connexion de demain l'écrira.

---

## Avant de rendre

- [ ] `npm run build` et `npm run lint` passent.
- [ ] Aucun `any` ; `import.meta.env` est typé dans `src/env.d.ts`.
- [ ] Aucun `fetch` en dehors de `src/api/client.ts`.
- [ ] Aucune donnée du serveur stockée dans un `useState` : elles passent par `useQuery`.
- [ ] Chaque mutation invalide les queries concernées.
- [ ] Après F5, les créations, likes, suppressions, éditions et favoris sont toujours là.
- [ ] `.env.local` n'est **pas** dans le dépôt (`git status` ne le montre pas).
- [ ] Commits réguliers, poussés sur GitHub.

Rendu : la branche `main` de votre dépôt `chirpy` à **[date et heure limites]**.

---

## Pièges fréquents

| Symptôme | Cause probable |
| --- | --- |
| Erreur CORS dans la console | Le backend n'autorise que `http://localhost:5173`. Si Vite a démarré sur 5174 (port occupé), fermez l'autre serveur. |
| `undefined/posts` dans l'onglet Réseau | `VITE_API_URL` absent ou mal nommé, ou serveur Vite pas relancé après la création de `.env.local`. |
| La v1 envoie des requêtes en boucle | Tableau de dépendances absent : mettez `[]`. |
| Deux requêtes au chargement (v1) | Normal en développement (StrictMode). La première doit être annulée. |
| Après une création, le fil ne bouge pas | `invalidateQueries({ queryKey: ["posts"] })` oublié dans `onSuccess`, ou clé différente. |
| `No QueryClient set, use QueryClientProvider to set one` | `<App />` n'est pas entouré de `<QueryClientProvider>`. |
| L'erreur met plusieurs secondes à s'afficher (v2) | TanStack Query réessaie 3 fois avant d'abandonner. C'est voulu. |
| Vos posts de test ont disparu | Le backend repart du seed à chaque redémarrage. C'est voulu aussi. |
| `401 Unauthorized` sur les créations | Token absent ou expiré : refaites l'étape 1.4 et relancez `npm run dev`. |
