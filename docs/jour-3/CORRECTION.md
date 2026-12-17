# Correction — TP Jour 3 (hooks, effets, fetch, TanStack Query)

> Cours React JS — M2 MBDS · Module 4

Ce dossier est le projet Chirpy complet à la fin du jour 3 : parties 1 à 4 et le bonus 1. Il part de la correction du jour 2 et parle au backend [REACT2627/backend](https://github.com/REACT2627/backend).

## ⚠️ Avant le TP : le backend doit avoir les routes de la partie 4

Le dépôt `REACT2627/backend`, dans son état actuel, ne propose ni suppression, ni édition, ni favoris : seulement `GET /posts`, `GET /posts/:id`, `POST /posts`, `POST /posts/:id/like`, `/auth/*` et `GET /users/:id`. Le fichier `backend-jour-3.patch`, livré à côté, ajoute ce qui manque :

| Route | Effet | Réponses |
| --- | --- | --- |
| `DELETE /posts/:id` | supprime **son** post | `204` · `403` · `404` |
| `PATCH /posts/:id` `{ content }` | modifie **son** post (même validation que la création) | `200` + post · `400` · `403` · `404` |
| `POST /posts/:id/favorite` | bascule le favori, comme le like | `200` + post |
| `PostView.favoritedByMe` | nouveau champ dans chaque post renvoyé | |

```bash
cd backend                      # votre clone de REACT2627/backend
git apply ../backend-jour-3.patch
npm run typecheck               # passe
git commit -am "feat: suppression, édition et favoris des posts (jour 3)"
git push
```

À pousser **avant** que les étudiants clonent le backend. Sans ce patch, la partie 4 n'est pas faisable telle qu'écrite.

## Lancer la correction

```bash
# Terminal 1 — backend (patché)
cd chirpy-backend && npm install && DELAY_MS=400 npm run dev

# Terminal 2 — token de alice, puis frontend
curl -s -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"alice123"}'
# copier le token dans chirpy/.env.local (voir .env.example)
cd chirpy && npm install && npm run dev
```

`npm run build` et `npm run lint` passent sans erreur ni avertissement.

**À chaque redémarrage du backend, il faut un nouveau token.** Le seed recrée les utilisateurs avec `crypto.randomUUID()` : le token reste valide (signature, date), mais son `sub` ne correspond plus à personne. `GET /posts` marche encore, `likedByMe` est faux partout, et toute écriture répond `401 Utilisateur introuvable`. `tsx watch` redémarre le serveur à chaque modification d'un fichier du backend : ça arrive vite. La correction affiche un bandeau dans ce cas (voir `App.tsx`).

## Ce qui change depuis le jour 2

```
.env.example                  ← NOUVEAU : modèle de .env.local (lui n'est jamais commité)
src/
├── env.d.ts                  ← NOUVEAU : types de import.meta.env
├── api/client.ts             ← NOUVEAU : apiFetch, le seul fetch du projet
├── types/index.ts            ← aligné sur l'API : plus d'avatarUrl ni de comments, + favoritedByMe
├── data/seed.ts              ← SUPPRIMÉ
├── main.tsx                  ← QueryClientProvider + devtools
├── App.tsx                   ← usePosts, useMe, useCreatePost ; chargement, erreur, réessayer
├── hooks/
│   ├── usePostsV1.ts         ← partie 2 (conservé pour comparaison, non utilisé)
│   ├── usePosts.ts           ← partie 3
│   ├── useCreatePost.ts      ← partie 3
│   ├── useToggleLike.ts      ← partie 3
│   ├── useMe.ts              ← E1/E2 : qui suis-je ?
│   ├── useDeletePost.ts      ← E1
│   ├── useEditPost.ts        ← E2
│   ├── useToggleFavorite.ts  ← E3
│   └── useToggleLikeOptimistic.ts ← bonus 1
└── components/
    ├── PostCard.tsx/.css     ← ses mutations, mode édition, erreur serveur
    ├── PostActions.tsx/.css  ← favori, modifier, supprimer ; boutons désactivés pendant une mutation
    ├── NewPostForm.tsx       ← pending, erreur serveur, vidé seulement en cas de succès
    ├── FeedToolbar.tsx       ← filtre « Favoris »
    ├── Feed.tsx/.css         ← plus de callbacks ; styles chargement/erreur
    ├── Avatar.tsx            ← initiales seulement (l'API n'a pas d'image)
    └── icons.tsx             ← + BookmarkIcon, EditIcon ; − CommentIcon
```

## Partie 1 — Préparer le terrain

**1.3 Types.** La réponse de `curl /posts` donne la forme exacte. Trois écarts avec le jour 2 :

- `avatarUrl` n'existe pas → `Avatar` n'affiche plus que les initiales ;
- `comments` n'existe pas → le bouton commentaires disparaît ;
- `author` est bien un objet complet (`PublicUser`), et `likedByMe` est calculé par le serveur à partir du token.

```ts
export interface User { id: string; username: string; displayName: string; bio: string; createdAt: string }
export interface Post {
  id: string; author: User; content: string; createdAt: string;
  likes: number; likedByMe: boolean; favoritedByMe: boolean;
}
```

Après ce changement, `npm run build` liste les composants à adapter : c'est l'intérêt de laisser TypeScript guider.

**1.5 / 1.6** : `env.d.ts` et `api/client.ts` sont ceux de l'énoncé, sans changement.

## Partie 2 — v1 : `usePosts` à la main

Voir `src/hooks/usePostsV1.ts`. Les trois points à vérifier dans les copies :

1. **Le nettoyage** : `return () => ctrl.abort()`. Sans lui, en StrictMode, deux requêtes aboutissent.
2. **`AbortError` filtré** : une requête annulée n'est pas une erreur à montrer.
3. **`finally` protégé** : `if (!ctrl.signal.aborted) setLoading(false)`. Sinon la requête annulée du premier montage remet `loading` à `false` pendant que la seconde est encore en vol. On ne le voit pas à l'œil, mais c'est un état faux.

Erreurs fréquentes : tableau de dépendances absent (requêtes en boucle), `async` directement sur la fonction passée à `useEffect` (elle doit renvoyer le nettoyage, pas une promesse), `res.json()` sans vérifier `res.ok` (ici c'est `apiFetch` qui s'en charge).

## Partie 3 — v2 : TanStack Query

`usePosts`, `useCreatePost` et `useToggleLike` sont ceux de l'énoncé. Le seul à écrire (3.4) :

```ts
export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string): Promise<void> => {
      await apiFetch(`/posts/${postId}/like`, { method: "POST" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
```

### `App` (3.5)

```tsx
const { data: posts = [], isPending, error, refetch } = usePosts();
const createPost = useCreatePost();
```

- **Chargement / erreur** : `isPending` puis `error`, avec un bouton « Réessayer » qui appelle `refetch()`. Backend arrêté : l'erreur arrive après ~7 s, le temps des 3 nouvelles tentatives par défaut.
- **Recherche, tri, abonnements** : inchangés, ils travaillent sur `posts`, qui vient du serveur. Ce sont des valeurs **dérivées** : jamais copiées dans un `useState`.
- **« Qui suivre »** : `seed.ts` disparaît, et le backend n'a pas de `GET /users`. La liste est dérivée des auteurs du fil (un `Map` par id pour dédoublonner, sans l'utilisateur connecté). Les abonnements restent un état local : il n'y a pas de route « suivre ».

### `NewPostForm`

```tsx
<NewPostForm
  onCreate={(content) => createPost.mutateAsync(content)}
  pending={createPost.isPending}
  serverError={createPost.error?.message}
/>
```

Le formulaire ne vide le champ **qu'en cas de succès** (`.then(() => setContent(""))`) : si le serveur refuse, l'utilisateur ne perd pas son texte. `mutateAsync` renvoie une promesse, `mutate` non : c'est pour ça qu'on l'utilise ici. Le bouton affiche « Envoi… » et reste désactivé pendant l'appel ; Ctrl+Entrée est ignoré pendant l'envoi (pas de doublon).

Accepté aussi : `createPost.mutate(content)` sans attendre, en vidant le champ tout de suite. C'est ce que suggère l'énoncé ; la version ci-dessus est meilleure mais pas exigée.

## Partie 4 — En autonomie

### Qui est « moi » ? — `useMe`

Pour n'afficher Modifier/Supprimer que sur ses posts, il faut l'id de l'utilisateur du token. `GET /auth/me` le donne :

```ts
useQuery({ queryKey: ["me"], queryFn: …"/auth/me"…, staleTime: Infinity, retry: false });
```

`staleTime: Infinity` : l'utilisateur ne change pas pendant la session. `retry: false` : un token refusé le restera. Comparer `post.author.username === "alice"` en dur marche aussi pour aujourd'hui ; c'est accepté, mais fragile.

Si `/auth/me` échoue alors que le fil se charge, le problème vient du token (pas du réseau) : `App` affiche un bandeau qui renvoie à l'étape 1.4.

### Où mettre les mutations d'un post ?

Dans l'énoncé, `toggleLike` est dans `App` (3.5). Pour la partie 4, la correction déplace **toutes** les mutations d'un post dans `PostCard` : chaque carte a alors son propre `isPending` et son propre `error`. Supprimer un post ne grise que cette carte, et un 404 s'affiche sous le bon post. Avec les mutations dans `App`, un seul `error` est partagé par tout le fil.

Les deux organisations sont acceptées ; une copie qui garde tout dans `App` doit quand même afficher l'erreur au bon endroit (par exemple avec `mutate(id, { onError })`).

### E1 — Supprimer

```ts
mutationFn: async (postId: string): Promise<void> => {
  await apiFetch(`/posts/${postId}`, { method: "DELETE" });   // 204 : pas de res.json() !
},
onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
```

- Le piège : `return res.json()` sur un `204 No Content` lève une erreur, alors que la suppression a réussi.
- `onSuccess`, pas `onSettled` : en cas d'échec, la carte reste et le message s'affiche. Avec `onSettled`, un 404 ferait disparaître la carte… et son message d'erreur avec elle : exactement le « disparaît en silence » que l'énoncé interdit.
- Pour tester l'erreur : supprimer le post avec `curl -X DELETE` puis cliquer dans l'interface → « Post introuvable » sous la carte.
- Le `403` ne se voit pas dans l'interface (le bouton n'existe que sur ses posts) : le backend protège quand même, c'est lui qui fait foi.

### E2 — Éditer

`useEditPost` prend un objet, car `mutationFn` ne reçoit qu'un argument :

```ts
mutationFn: async ({ postId, content }: { postId: string; content: string }): Promise<Post> => …
```

Dans `PostCard`, trois états **locaux** : `isEditing`, `draft`, `validationError`.

- **Modifier** : `setDraft(post.content)` puis `setIsEditing(true)`. On pré-remplit au clic, pas avec `useState(post.content)` seul : sinon, après une modification ailleurs, le brouillon garde l'ancien texte.
- **Annuler** : `setIsEditing(false)`, et c'est tout. Le texte affiché est toujours `post.content`, la donnée du serveur : il n'y a rien à « restaurer ».
- **Enregistrer** : `PostSchema.safeParse({ content: draft })`, la même validation qu'à la création, puis `editPost.mutate(…, { onSuccess: () => setIsEditing(false) })`. Le mode édition ne se ferme qu'en cas de succès ; une erreur `400`/`403` reste affichée dans le `Field`.

Erreur fréquente : modifier `post.content` directement, ou copier `posts` dans un état local pour « éditer » la liste. Le serveur est la source de vérité ; on invalide `["posts"]` et TanStack Query recharge.

### E3 — Favoris

- `useToggleFavorite` : copie conforme de `useToggleLike`, route `POST /posts/:id/favorite`.
- Bouton bascule avec `aria-pressed={post.favoritedByMe}`, même style que le like.
- Le filtre est un troisième mode de `SortMode` (`"favorites"`), et une ligne **dérivée** dans `App` :

```ts
.filter((p) => sort !== "favorites" || p.favoritedByMe)
```

Pas de liste de favoris dans un `useState` : l'information est déjà dans chaque post renvoyé par le serveur. Le message vide dit « Aucun favori pour l'instant ».

## Bonus 1 — Like optimiste

`src/hooks/useToggleLikeOptimistic.ts`, à importer dans `PostCard` à la place de `useToggleLike` pour l'essayer. Les trois temps :

1. `onMutate` : `cancelQueries` (un rechargement en cours écraserait la modification), copie de l'ancien cache, `setQueryData` avec le like inversé ; la copie est renvoyée comme contexte.
2. `onError` : on remet la copie.
3. `onSettled` : on invalide, pour se recaler sur le serveur dans tous les cas.

Avec `DELAY_MS=400`, la différence se voit nettement.

## Bonus 3 — Préparer le jour 4

Non inclus ici, car c'est le premier pas du jour 4. Il suffit d'un `src/api/auth.ts` qui lit et écrit `localStorage` sous la clé `chirpy.token`, et d'`apiFetch` qui l'utilise à la place de `VITE_DEV_TOKEN`.

## Vérifié

Contre le backend patché, `DELAY_MS=400`, dans Chrome :

- « Chargement… » puis 15 posts ; « Qui suivre » = Bob et Charlie ;
- création : « Envoi… », le post apparaît en tête, le champ se vide ; toujours là après F5 ;
- like et favori : compteur et `aria-pressed` mis à jour ; filtre Favoris = 1 post ;
- édition : pré-remplie, 300 caractères → « Maximum 280 caractères », Annuler rend le texte d'origine, Enregistrer persiste après F5 ;
- suppression d'un post déjà supprimé → « Post introuvable » sous la carte, rien ne disparaît ; suppression normale → 15 → 14 ;
- backend arrêté → « Impossible de charger le fil » + Réessayer ; backend redémarré avec l'ancien token → bandeau « Token de développement refusé ».
