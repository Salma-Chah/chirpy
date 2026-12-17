# Correction — TP Jour 1 (Chirpy statique)

> Cours React JS — M2 MBDS · Module 1

Ce dossier est un projet Chirpy complet à la fin du jour 1 : parties 3 et 4 du TP, styles inclus.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build : passe sans erreur
npm run lint     # passe sans erreur
```

Les solutions des exercices courts (A1 à A7) sont dans l'énoncé, repliées sous chaque exercice.

## Arborescence

```
src/
├── main.tsx
├── App.tsx                ← assemble la page : Layout + Header + Feed + SuggestionList
├── index.css              ← tokens, mode sombre, base, boutons (.btn)
├── types/index.ts         ← User, Post
├── data/seed.ts           ← 4 utilisateurs, 5 posts (du plus récent au plus ancien)
├── utils/date.ts          ← formatRelativeTime (C3), formatFullDate
└── components/
    ├── Layout.tsx/.css        ← C1 : trois zones, slots header / sidebar / children
    ├── Header.tsx/.css
    ├── Feed.tsx/.css          ← liste + état vide (C4)
    ├── PostCard.tsx/.css      ← assemble les trois morceaux
    ├── PostHeader.tsx         ← avatar, nom, @username, date relative
    ├── PostBody.tsx
    ├── PostActions.tsx/.css   ← like et commentaires (cliquables au jour 2)
    ├── Avatar.tsx/.css        ← image ou initiales
    ├── SuggestionList.tsx/.css ← C2 : « Qui suivre »
    ├── UserRow.tsx            ← C2 : une ligne, réutilise Avatar
    └── icons.tsx              ← icônes SVG en ligne (cœur, bulle)
```

## Partie 3 — Le fil d'actualité

**Les types.** `Post.author` est un `User` complet, pas un identifiant : au jour 1, on n'a pas d'API à interroger, l'objet est directement disponible.

**`PostCard` reçoit l'objet, ses enfants reçoivent des champs.** `PostCard` a besoin de tout le post : on lui passe l'objet. `PostHeader` n'a besoin que de l'auteur et de la date, `PostBody` que du texte, `PostActions` que des compteurs. Des props étroites rendent chaque composant réutilisable et lisible sans le reste de l'app.

```tsx
export function PostCard({ post }: PostCardProps) {
  return (
    <article className="post-card">
      <PostHeader author={post.author} createdAt={post.createdAt} />
      <PostBody content={post.content} />
      <PostActions likes={post.likes} comments={post.comments} />
    </article>
  );
}
```

**`Feed` et `key`.** `key={post.id}` : un identifiant stable venu des données, jamais l'index.

**Sémantique et accessibilité.**

- Chaque post est un `<article>`, la date un `<time dateTime="…">` (lisible par les machines), avec la date complète en infobulle (`title`).
- L'avatar est décoratif (`aria-hidden`, `alt=""`) : le nom est écrit juste à côté.
- Les boutons de `PostActions` ont un `aria-label` (« 42 j'aime »), car une icône seule ne dit rien à un lecteur d'écran.

## Partie 4 — En autonomie

### C1 — `Layout`

```tsx
interface LayoutProps {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}
```

`Layout` ne connaît aucun autre composant de Chirpy : il place ce qu'on lui donne. `App.tsx` se lit comme le plan de la page :

```tsx
<Layout header={<Header />} sidebar={<SuggestionList users={users} />}>
  <Feed posts={posts} />
</Layout>
```

La mise en page est une grille CSS (`Layout.css`) : deux colonnes au-dessus de 900 px, une seule en dessous (la barre latérale passe sous le fil).

### C2 — « Qui suivre »

Deux composants : `SuggestionList` (le titre et la liste) et `UserRow` (une ligne). `UserRow` réutilise `Avatar` avec une taille différente (`size={40}`) : c'est l'intérêt d'avoir fait d'`Avatar` un composant dès la partie 3.

La liste est un vrai `<ul>`, chaque `<li>` porte la `key`.

### C3 — Date relative

```ts
export function formatRelativeTime(iso: string, now: Date = new Date()): string
```

- **Pure** : `now` est un paramètre. Pour la tester, on passe une date fixe, et le résultat est toujours le même.
- `Intl.RelativeTimeFormat("fr", { numeric: "auto" })` produit « hier » plutôt que « il y a 1 jour ».
- On parcourt les unités de la plus grande (année) à la plus petite (minute) et on garde la première qui « tient » dans l'écart. Sous une minute : « à l'instant ».
- Le formateur `Intl` est créé une fois, hors de la fonction : le recréer à chaque appel coûterait pour rien.

### C4 — État vide

Un `return` anticipé dans `Feed` :

```tsx
if (posts.length === 0) {
  return (
    <div className="feed-empty">
      <p className="feed-empty__title">Aucun post pour l'instant</p>
      <p className="feed-empty__text">Les nouveaux posts apparaîtront ici.</p>
    </div>
  );
}
```

Testez-le en passant `posts={[]}` dans `App.tsx`.

### C5 — Défi : posts avec image

Non intégré au projet pour garder un type `Post` simple pour le jour 2. Voici la solution, à essayer sur une branche :

```tsx
interface BasePost {
  id: string;
  author: User;
  createdAt: string;
  likes: number;
  comments: number;
}

export interface TextPost extends BasePost {
  kind: "text";
  content: string;
}

export interface ImagePost extends BasePost {
  kind: "image";
  imageUrl: string;
  caption: string;
}

export type Post = TextPost | ImagePost; // union discriminée sur `kind`

export function PostContent({ post }: { post: Post }) {
  if (post.kind === "image") {
    // Ici, TypeScript sait que post est un ImagePost
    return <PostImage imageUrl={post.imageUrl} caption={post.caption} />;
  }
  return <PostBody content={post.content} />;
}
```

- Lire `post.imageUrl` sans tester `kind` est refusé : `Property 'imageUrl' does not exist on type 'TextPost'`.
- On **ajoute** `PostImage` au lieu de remplir `PostBody` de conditions : la complexité monte en composant.

### C6 — Défi : le style

- `index.css` : les **tokens** (couleurs, espacements, rayons, ombres) en variables CSS, un mode sombre automatique (`prefers-color-scheme`), un focus clavier toujours visible, et les boutons réutilisables `.btn`.
- Un fichier `.css` à côté de chaque composant qui en a besoin, importé dans le composant.
- Le seul style inline est la taille calculée de l'avatar (`style={{ width: size, height: size }}`) : c'est une valeur qui vient d'une prop.

Le détail des classes est dans le **kit de styles** (`STYLES.md`), qui couvre aussi les composants du jour 2.

## Erreurs fréquentes vues en correction

| Ce qu'on voit | Pourquoi c'est un problème |
| --- | --- |
| `PostCard` reçoit 6 props séparées issues de `post` | Bruit chez l'appelant, et 6 endroits à modifier si `Post` évolue. |
| `key={index}` dans `Feed` | Bug latent dès que la liste sera triée ou filtrée (jour 2). |
| Date formatée directement dans le JSX de `PostHeader` | Impossible à tester ; une fonction pure dans `utils/` l'est. |
| `Layout` qui importe `Feed` | `Layout` n'est plus réutilisable : il doit recevoir son contenu. |
| Avatar dupliqué dans `UserRow` | Deux copies à maintenir ; `Avatar` existe déjà. |
| `<div onClick>` pour les boutons | Inaccessible au clavier : un `<button type="button">`. |
