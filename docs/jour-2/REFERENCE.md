# Correction — TP Jour 2 (état, événements, listes, formulaires)

> Cours React JS — M2 MBDS · Modules 2 et 3

Ce dossier est le projet Chirpy complet à la fin du jour 2 : parties 3 et 4 du TP, styles inclus. Il part de la correction du jour 1.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build : passe sans erreur
npm run lint     # passe sans erreur
```

Les solutions des exercices courts (2.1 à 2.9) sont dans l'énoncé, repliées sous chaque exercice.

## Ce qui change depuis le jour 1

```
src/
├── App.tsx                ← possède posts, followedIds, query, sort
├── types/index.ts         ← Post gagne likedByMe
├── data/seed.ts           ← likedByMe + currentUser
├── schemas/post.ts        ← NOUVEAU : PostSchema (Zod), MAX_POST_LENGTH
└── components/
    ├── NewPostForm.tsx/.css   ← NOUVEAU : formulaire contrôlé + Zod + Ctrl+Entrée
    ├── Field.tsx/.css         ← NOUVEAU (C6) : libellé + champ + aide + erreur
    ├── FeedToolbar.tsx/.css   ← NOUVEAU (C1, C2) : recherche + tri
    ├── Feed.tsx               ← onToggleLike, onDelete, message vide personnalisé
    ├── PostCard.tsx           ← transmet onToggleLike et onDelete
    ├── PostActions.tsx/.css   ← like actif (aria-pressed), bouton supprimer
    ├── Header.tsx             ← affiche « Vous suivez N comptes »
    ├── SuggestionList.tsx     ← reçoit followedIds et onToggleFollow
    └── UserRow.tsx            ← bouton Suivre / Suivi
```

## Partie 3 — Like et nouveau post

### L'état levé dans `App`

`App` est l'ancêtre commun de `NewPostForm` (qui ajoute des posts) et de `Feed` (qui les affiche et les like) : c'est lui qui possède `posts`.

```tsx
const [posts, setPosts] = useState<Post[]>(initialPosts);
```

### Le like

```tsx
function toggleLike(postId: string) {
  setPosts((prev) =>
    prev.map((p) =>
      p.id === postId
        ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? p.likes - 1 : p.likes + 1 }
        : p,
    ),
  );
}
```

- `setPosts((prev) => …)` : la nouvelle liste dépend de l'ancienne.
- `map` crée un nouveau tableau ; seul le post visé est recréé avec le spread.
- `likedByMe` et `likes` sont tous deux lus sur l'**ancien** objet `p` : les deux lignes restent cohérentes.

Le chemin du clic : `PostActions` appelle `onToggleLike()` → `PostCard` le transmet → `Feed` y ajoute l'id (`() => onToggleLike(post.id)`) → `App` met à jour. Chaque composant ne connaît que ce dont il a besoin.

Le bouton porte `aria-pressed={liked}` : le kit de styles remplit le cœur, et les lecteurs d'écran annoncent « activé ».

### Le formulaire

`NewPostForm` est **contrôlé**, parce qu'il affiche un compteur pendant la saisie. Il possède `content` et `error` ; les posts ne lui appartiennent pas, il les propose au parent avec `onCreate`.

```tsx
const remaining = MAX_POST_LENGTH - content.length; // dérivé : pas d'état
```

La validation passe par Zod :

```tsx
const res = PostSchema.safeParse({ content });
if (!res.success) {
  setError(res.error.issues[0]?.message ?? "Erreur");
  return;
}
onCreate(res.data.content); // texte nettoyé par .trim()
```

- Le bouton est désactivé tant que le contenu n'est fait que d'espaces (`content.trim() === ""`).
- L'erreur s'efface dès que l'utilisateur recommence à taper.
- `aria-invalid` et `aria-describedby` relient la zone de texte à son message d'erreur.

### La création

```tsx
const newPost: Post = {
  id: crypto.randomUUID(), // généré une fois, à la création : jamais pendant le rendu
  author: currentUser,
  // …
};
setPosts((prev) => [newPost, ...prev]);
```

## Partie 4 — En autonomie

### C1 — Recherche

Un seul nouvel état, `query`. La liste filtrée est **calculée** à chaque rendu :

```tsx
const q = query.trim().toLowerCase();
const visiblePosts = posts.filter((p) => q === "" || p.content.toLowerCase().includes(q));
```

Sans résultat, `Feed` reçoit un `emptyMessage` qui reprend la recherche.

### C2 — Tri

```tsx
type SortMode = "recent" | "popular";

.toSorted((a, b) =>
  sort === "popular" ? b.likes - a.likes : b.createdAt.localeCompare(a.createdAt),
);
```

- `toSorted` renvoie une copie triée ; `sort()` trierait le tableau d'état **sur place**, c'est-à-dire une mutation.
- Les dates ISO 8601 se comparent correctement comme des chaînes.
- Filtre puis tri : les deux se combinent naturellement.

### C3 — Suivre des comptes

L'en-tête **lit** les abonnements, les suggestions les **modifient** : l'état va dans `App`.

```tsx
const [followedIds, setFollowedIds] = useState<string[]>([]);

function toggleFollow(userId: string) {
  setFollowedIds((prev) =>
    prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
  );
}
```

- On stocke des **identifiants**, pas des copies d'objets `User` : une seule source de vérité pour chaque utilisateur.
- Le nombre d'abonnements est dérivé : `followedIds.length`.
- L'utilisateur connecté est retiré des suggestions (on ne se suit pas soi-même).

### C4 — Poster au clavier

La validation est extraite dans `submit()`, appelée par `handleSubmit` (bouton) et par `handleKeyDown` (`Ctrl` ou `Cmd` + `Entrée`). `Entrée` seul va toujours à la ligne.

### C5 — Supprimer ses propres posts

```tsx
onDelete={post.author.id === currentUserId ? () => onDelete(post.id) : undefined}
```

`PostActions` n'affiche le bouton que si `onDelete` existe. La suppression passe par `App` avec `filter`.

**Le test des keys** : likez un post, supprimez un post au-dessus de lui. Le like reste sur le bon post, parce que les keys sont des identifiants (`post.id`). Avec `key={index}`, il aurait glissé sur le voisin.

### C6 — `Field`

```tsx
<Field id="new-post" label="Nouveau post" hint="Ctrl + Entrée pour publier" error={error}>
  <textarea id="new-post" … />
</Field>
```

- `children: ReactNode` : `Field` accepte n'importe quel champ.
- `hint` et `error` sont optionnels ; l'erreur remplace l'aide et porte `role="alert"`.
- Réutilisable tel quel pour le formulaire de connexion du jour 4.

## Erreurs fréquentes vues en correction

| Ce qu'on voit | Pourquoi c'est un problème |
| --- | --- |
| `const [filtered, setFiltered] = useState(posts)` | Copie d'une donnée : elle ne suit plus les ajouts. Calculez-la. |
| `posts.sort(…)` dans le rendu | Mutation du tableau d'état. Utilisez `toSorted()` ou `[...posts].sort()`. |
| `setPosts([...posts, p])` dans un callback différé | Valeur périmée possible ; préférez `setPosts((prev) => […])`. |
| `onClick={onDelete(post.id)}` | Appel pendant le rendu ; TypeScript le refuse. `() => onDelete(post.id)`. |
| Des objets `User` copiés dans `followedIds` | Deux sources de vérité ; stockez les identifiants. |
| Validation dupliquée entre le bouton et Ctrl+Entrée | Deux versions qui divergeront ; une seule fonction `submit()`. |
| `id: Date.now()` ou `Math.random()` dans le JSX | Généré à chaque rendu ; l'id se crée une fois, à la création du post. |
