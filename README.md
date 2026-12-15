# TP Jour 2 — État, événements, listes et formulaires

> Cours React JS — M2 MBDS · Modules 2 et 3

À la fin de ce TP, vous savez :

- stocker de l'état avec `useState`, le typer, et le mettre à jour sans le muter ;
- réagir aux événements (clic, saisie, envoi, clavier) et typer leurs handlers ;
- choisir entre un champ contrôlé et un champ non contrôlé, et valider une saisie avec Zod ;
- lever l'état dans l'ancêtre commun et modifier un élément d'une liste.

Objectif de fin de journée : **dans Chirpy, on peut liker un post et en publier un nouveau, validé.**

| Partie | Contenu | Mode | Durée indicative |
| --- | --- | --- | --- |
| 1 | Reprendre le projet | Guidé, pas à pas | 15 min |
| 2 | Exercices courts (2.1 à 2.9) | Guidé, solutions repliées | 60 min |
| 3 | Chirpy : like et nouveau post | Guidé, squelettes fournis | 60 min |
| 4 | Chirpy : recherche, tri, abonnements… | **En autonomie**, sans solution | le reste du temps |

Faites au moins **2.1 à 2.7** avant de passer à la partie 3.

---

## Partie 1 — Reprendre le projet

### 1.1 Partir d'un jour 1 propre

```bash
cd chirpy
git status        # rien en attente ?
npm run build     # doit passer
git tag jour-1    # marque la fin du jour 1
git push --tags
```

Si votre jour 1 n'est pas terminé, comparez-le à la **correction du jour 1** et reprenez ce qui manque. Lisez-la plutôt que de la copier : la partie 4 d'aujourd'hui s'appuie sur votre compréhension de `Layout`, `Feed` et `PostCard`.

### 1.2 Installer Zod

```bash
npm install zod
```

### 1.3 Intégrer le kit de styles

Le kit fournit une identité visuelle à Chirpy : couleurs, mode sombre automatique, focus visible au clavier, mise en page responsive.

1. Remplacez `src/index.css` par celui du kit.
2. Copiez les fichiers `.css` du kit dans `src/components/`, à côté des composants du même nom.
3. Importez chaque feuille dans son composant : `import "./PostCard.css";`
4. Utilisez les noms de classes indiqués dans `STYLES.md` (le kit les documente composant par composant).

Les feuilles `NewPostForm.css` et `FeedToolbar.css` serviront aujourd'hui, pour les composants que vous allez créer.

### 1.4 Faire évoluer les données

Le like a besoin de savoir si **vous** avez déjà liké un post.

1. Dans `src/types/index.ts`, ajoutez au type `Post` un champ `likedByMe: boolean`.
2. `npm run build` : TypeScript signale chaque post de `seed.ts` qui n'a pas ce champ. Ajoutez-le (`true` pour un ou deux posts, `false` pour les autres).
3. Toujours dans `seed.ts`, exportez l'utilisateur connecté (en dur jusqu'au jour 4) :

```ts
export const currentUser: User = david; // ou l'un de vos utilisateurs
```

```bash
git commit -am "chore: likedByMe et currentUser"
```

---

## Partie 2 — Exercices courts

Même format qu'hier : **du code qui ment → une question → une solution**. Écrivez chaque exercice dans `src/exercices/2-1.tsx`, `2-2.tsx`… ; `npm run build` vérifie leurs types.

**Cherchez d'abord.** Ne dépliez la solution qu'après avoir une réponse qui compile.

### 2.1 — Le compteur qui ne compte pas

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return <button type="button" onClick={addThree}>+3 ({count})</button>;
}
```

Après un clic, le bouton affiche `+3 (1)`. Pourquoi pas 3 ? Corrigez.

<details>
<summary>Solution</summary>

Un rendu est un **instantané** : pendant tout ce rendu, `count` vaut 0. Les trois appels demandent tous « 0 + 1 ».

```tsx
function addThree() {
  setCount((prev) => prev + 1);
  setCount((prev) => prev + 1);
  setCount((prev) => prev + 1);
}
```

Avec le setter fonctionnel, React enchaîne les fonctions : chacune reçoit le résultat de la précédente. Règle : **si la nouvelle valeur dépend de l'ancienne, `setX(prev => …)`**.

</details>

### 2.2 — Le bouton refusé par TypeScript

```tsx
interface TodoItemProps {
  id: string;
  text: string;
  onDelete: (id: string) => void;
}

function TodoItem({ id, text, onDelete }: TodoItemProps) {
  return (
    <li>
      {text}
      <button type="button" onClick={onDelete(id)}>Supprimer</button>
    </li>
  );
}
```

`npm run build` refuse ce code. Lisez l'erreur : que dit-elle, et que se passerait-il en JavaScript pur ?

<details>
<summary>Solution</summary>

L'erreur : `Type 'void' is not assignable to type 'MouseEventHandler<HTMLButtonElement>'`.

`onClick={onDelete(id)}` **appelle** `onDelete` pendant le rendu et passe son résultat (`undefined`) à `onClick`. Sans TypeScript, chaque todo serait supprimé dès son affichage, et si la suppression met à jour un état, on obtient une boucle de rendus.

```tsx
<button type="button" onClick={() => onDelete(id)}>Supprimer</button>
```

On passe **une fonction**, que React appellera au clic.

</details>

### 2.3 — Le like qui ne s'affiche pas

```tsx
function LikeButton() {
  const [like, setLike] = useState({ count: 0, byMe: false });

  function toggle() {
    like.byMe = !like.byMe;
    like.count += like.byMe ? 1 : -1;
    setLike(like);
  }

  return (
    <button type="button" onClick={toggle}>
      {like.byMe ? "♥" : "♡"} {like.count}
    </button>
  );
}
```

On clique : rien ne change à l'écran. Pourquoi ?

<details>
<summary>Solution</summary>

`toggle` **mute** l'objet d'état, puis passe à `setLike` la **même référence**. React compare l'ancienne et la nouvelle valeur avec `Object.is`, les trouve identiques, et ne refait pas le rendu.

```tsx
function toggle() {
  setLike((prev) => ({
    byMe: !prev.byMe,
    count: prev.byMe ? prev.count - 1 : prev.count + 1,
  }));
}
```

On crée un **nouvel objet**. Bonus accessibilité : ajoutez `aria-pressed={like.byMe}` au bouton, pour que l'état « liké » soit annoncé par les lecteurs d'écran.

</details>

### 2.4 — L'état en trop

```tsx
function SearchablePosts({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Post[]>(posts);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
    setResults(posts.filter((p) => p.content.includes(e.target.value)));
  }

  return (
    <>
      <input value={query} onChange={handleChange} />
      <ul>
        {results.map((p) => <li key={p.id}>{p.content}</li>)}
      </ul>
    </>
  );
}
```

Le parent ajoute un post à `posts` : il n'apparaît pas dans la liste. Trouvez **deux** anti-patterns.

<details>
<summary>Solution</summary>

1. **Copier une prop dans l'état** : `useState(posts)` ne lit `posts` qu'au premier rendu. Quand le parent change la liste, `results` garde l'ancienne.
2. **Stocker ce qui peut être calculé** : `results` se déduit entièrement de `posts` et de `query`.

```tsx
function SearchablePosts({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const results = posts.filter((p) =>
    p.content.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>
        {results.map((p) => <li key={p.id}>{p.content}</li>)}
      </ul>
    </>
  );
}
```

Un seul état (`query`), et une valeur dérivée recalculée à chaque rendu : elle ne peut pas être fausse. Au passage, la recherche ignore maintenant la casse.

</details>

### 2.5 — Contrôlé ou non contrôlé ?

Convertissez ce formulaire contrôlé en formulaire non contrôlé, puis dites lequel préférer.

```tsx
import { useState } from "react";
import type { FormEvent } from "react";

function Form() {
  const [content, setContent] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log(content);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={content} onChange={(e) => setContent(e.target.value)} />
      <button type="submit">OK</button>
    </form>
  );
}
```

<details>
<summary>Solution</summary>

```tsx
import type { FormEvent } from "react";

function Form() {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const content = String(data.get("content") ?? "");
    console.log(content);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="content" />
      <button type="submit">OK</button>
    </form>
  );
}
```

- L'`input` a besoin d'un attribut `name` : c'est par lui que `FormData` retrouve la valeur.
- `data.get()` renvoie `string`, `File` ou `null` : `String(… ?? "")` garantit une chaîne.

**À préférer ici : le non contrôlé.** On ne fait rien de la valeur avant l'envoi (pas de compteur, pas de validation en direct), donc un état React n'apporte rien. Le contrôlé devient utile dès qu'on affiche ou vérifie quelque chose **pendant** la saisie.

</details>

### 2.6 — Le « 0 » qui s'affiche

```tsx
{count && <Badge count={count} />}
```

Quand il n'y a aucune notification, la page affiche « 0 ». Pourquoi ?

<details>
<summary>Solution</summary>

`0 && <Badge />` vaut `0` (l'opérande de gauche, puisqu'elle est fausse). Or React affiche les nombres : il rend le texte « 0 ». `false`, `null` et `undefined`, eux, ne s'affichent pas.

```tsx
{count > 0 && <Badge count={count} />}
// ou
{count > 0 ? <Badge count={count} /> : null}
```

Règle : à gauche de `&&`, **un vrai booléen**, jamais un nombre brut.

</details>

### 2.7 — Le bug de `key={index}`

```tsx
function Todos() {
  const [todos, setTodos] = useState([
    { id: "a", text: "Apprendre React" },
    { id: "b", text: "Finir le TP" },
    { id: "c", text: "Se reposer" },
  ]);

  function remove(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <ul>
      {todos.map((t, i) => (
        <li key={i}>
          <input defaultValue={t.text} />
          <button type="button" onClick={() => remove(t.id)}>Supprimer</button>
        </li>
      ))}
    </ul>
  );
}
```

Testez : supprimez la **première** tâche. Que voyez-vous ? Expliquez, puis corrigez.

<details>
<summary>Solution</summary>

Après la suppression, la liste affiche « Apprendre React » et « Finir le TP » : la tâche supprimée semble toujours là, et c'est « Se reposer » qui a disparu.

Avec `key={index}`, React voit les clés 0 et 1 toujours présentes, et la clé 2 disparaître. Il garde donc les deux premiers `<li>` (avec leurs `<input>`) et détruit le troisième. Les inputs gardés ne se mettent pas à jour : `defaultValue` n'est lu qu'à la création du champ. Le premier input, qui affichait « Apprendre React », reste tel quel.

```tsx
<li key={t.id}>
```

Avec un identifiant stable, c'est la clé `"a"` qui disparaît : React détruit le bon élément. Le même décalage touche l'état interne (`useState`), le focus et la saisie en cours de tout composant d'une liste.

</details>

### 2.8 — Lever l'état

Deux compteurs doivent afficher leur somme. Où mettre l'état ?

```tsx
function CounterA() {
  const [a, setA] = useState(0);
  return <button type="button" onClick={() => setA(a + 1)}>{a}</button>;
}

function CounterB() {
  const [b, setB] = useState(0);
  return <button type="button" onClick={() => setB(b + 1)}>{b}</button>;
}

function Sum() {
  /* comment lire a et b ? */
}
```

<details>
<summary>Solution</summary>

`a` et `b` sont lus par `Sum` et modifiés par les compteurs : ils montent dans l'**ancêtre commun** (`App`). Les compteurs ne possèdent plus rien : ils reçoivent leur valeur et signalent le clic.

```tsx
function Counter({ value, onInc }: { value: number; onInc: () => void }) {
  return <button type="button" onClick={onInc}>{value}</button>;
}

function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  return (
    <>
      <Counter value={a} onInc={() => setA((prev) => prev + 1)} />
      <Counter value={b} onInc={() => setB((prev) => prev + 1)} />
      <p>Somme : {a + b}</p>
    </>
  );
}
```

- Deux composants `CounterA` et `CounterB` identiques deviennent **un seul** `Counter` réutilisable.
- La somme est une valeur dérivée : aucun état pour elle.

</details>

### 2.9 — Un schéma Zod

Écrivez un schéma Zod pour un formulaire de contact :

- `email` : une adresse valide ;
- `message` : au moins 10 caractères, espaces autour retirés ;
- `newsletter` : booléen optionnel, `false` par défaut.

Puis obtenez le type TypeScript correspondant **sans le réécrire à la main**.

<details>
<summary>Solution</summary>

```ts
import { z } from "zod";

const ContactSchema = z.object({
  email: z.email("Email invalide"),
  message: z.string().trim().min(10, "Au moins 10 caractères"),
  newsletter: z.boolean().default(false),
});

type Contact = z.infer<typeof ContactSchema>;
// { email: string; message: string; newsletter: boolean }

type ContactInput = z.input<typeof ContactSchema>;
// { email: string; message: string; newsletter?: boolean | undefined }
```

- `z.email()` remplace `z.string().email()`, dépréciée depuis Zod 4.
- `.default(false)` rend le champ optionnel **en entrée** et garantit un booléen **en sortie** : pas besoin d'ajouter `.optional()`.
- `z.infer` donne le type des données **validées** ; `z.input`, celui de ce qu'on peut **passer** au schéma. Un seul endroit décrit la forme des données : le type ne peut plus diverger du schéma.

```ts
const res = ContactSchema.safeParse({ email: "pas-un-email", message: "court" });
// res.success === false
// res.error.issues.map((i) => i.message) → ["Email invalide", "Au moins 10 caractères"]
```

</details>

---

## Partie 3 — Chirpy : like et nouveau post (guidé)

L'arbre cible :

```
<App>                       ← possède posts (état levé)
├─ <Header>
├─ <NewPostForm onCreate>   ← possède content et error
└─ <Feed posts onToggleLike>
   └─ <PostCard post onToggleLike> × N
      └─ <PostActions liked onToggleLike>
```

### 3.1 Lever l'état des posts

Dans `App.tsx`, `posts` n'est plus importé directement dans le JSX : il devient un **état** de `App`, initialisé avec les données de départ.

```tsx
import { useState } from "react";
import { posts as initialPosts } from "./data/seed";
import type { Post } from "./types";

function App() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  // …
}
```

Le générique `<Post[]>` n'est pas obligatoire ici (l'inférence suffit), mais il documente l'intention et sert dès que la liste démarre vide.

### 3.2 Le like

**a. `PostActions`** reçoit deux nouvelles props et rend le bouton actif :

```tsx
interface PostActionsProps {
  likes: number;
  comments: number;
  liked: boolean;
  onToggleLike: () => void;
}
// TODO : sur le bouton like, aria-pressed={liked} et onClick={onToggleLike}.
// Le kit de styles colore le cœur quand aria-pressed vaut true.
```

**b. `PostCard`** reçoit `onToggleLike: () => void` et le transmet, avec `liked={post.likedByMe}`.

**c. `Feed`** reçoit `onToggleLike: (postId: string) => void`. Chaque `PostCard` n'a pas besoin de connaître son id : `Feed` le lui ajoute.

```tsx
<PostCard key={post.id} post={post} onToggleLike={() => onToggleLike(post.id)} />
```

**d. `App`** écrit la mise à jour. Complétez :

```tsx
function toggleLike(postId: string) {
  setPosts((prev) =>
    prev.map((p) =>
      // TODO : si p est le post visé, un NOUVEL objet avec likedByMe inversé
      //        et likes ajusté (+1 ou −1) ; sinon, p inchangé.
    ),
  );
}
```

Puis `<Feed posts={posts} onToggleLike={toggleLike} />`.

✅ Cliquez sur un cœur : il se remplit, le compteur augmente. Recliquez : retour à l'état initial.

### 3.3 Le schéma du post

Créez `src/schemas/post.ts` :

```ts
import { z } from "zod";

export const MAX_POST_LENGTH = 280;

export const PostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Le contenu ne peut pas être vide")
    .max(MAX_POST_LENGTH, `Maximum ${MAX_POST_LENGTH} caractères`),
});
```

### 3.4 Le formulaire `NewPostForm`

Un formulaire **contrôlé**, parce qu'on affiche un compteur pendant la saisie.

```tsx
// src/components/NewPostForm.tsx
import { useState } from "react";
import type { FormEvent } from "react";
import { MAX_POST_LENGTH, PostSchema } from "../schemas/post";
import "./NewPostForm.css";

interface NewPostFormProps {
  onCreate: (content: string) => void;
}

export function NewPostForm({ onCreate }: NewPostFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const remaining = MAX_POST_LENGTH - content.length; // dérivé : pas d'état

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO :
    // 1. valider { content } avec PostSchema.safeParse
    // 2. si échec : setError avec le message du premier problème, et s'arrêter
    // 3. sinon : onCreate(res.data.content), vider le champ, effacer l'erreur
  }

  return (
    <form className="post-form" onSubmit={handleSubmit} noValidate>
      {/* TODO : <label> (classe sr-only) + <textarea> contrôlé (value + onChange) */}
      {/* TODO : le message d'erreur, seulement s'il y en a un, avec role="alert" */}
      <div className="post-form__footer">
        {/* TODO : le compteur `remaining` */}
        {/* TODO : le bouton Poster, désactivé si le contenu ne contient que des espaces */}
      </div>
    </form>
  );
}
```

Consignes de détail :

- La `<textarea>` reçoit `aria-invalid={error !== null}` : le kit l'entoure de rouge en cas d'erreur.
- Le compteur prend la classe `is-warning` sous 20 caractères restants, `is-over` en dessous de 0. Calculez la classe à partir de `remaining` : c'est encore une valeur dérivée.
- Quand l'utilisateur recommence à taper, effacez l'erreur.

### 3.5 Créer le post

Dans `App`, écrivez `handleCreate` et branchez le formulaire au-dessus du fil :

```tsx
import { currentUser } from "./data/seed";

function handleCreate(content: string) {
  const newPost: Post = {
    id: crypto.randomUUID(), // généré une fois, à la création
    author: currentUser,
    content,
    createdAt: new Date().toISOString(),
    likes: 0,
    comments: 0,
    likedByMe: false,
  };
  // TODO : ajouter newPost EN TÊTE de la liste, sans muter posts
}
```

Le formulaire va dans le contenu principal du `Layout`, au-dessus de `<Feed>`.

### ✅ Point de contrôle

- Un post publié apparaît en tête du fil, signé de l'utilisateur connecté, daté « à l'instant ».
- Un message vide ou fait d'espaces ne peut pas être posté ; au-delà de 280 caractères, l'erreur s'affiche.
- Le like fonctionne sur tous les posts, y compris ceux que vous venez de créer.
- `npm run build` et `npm run lint` passent, la console est vide.
- Commit : `git commit -am "feat: like et création de post"` puis `git push`.

---

## Partie 4 — Chirpy en autonomie

**Pas de squelette, pas de solution.** Chaque tâche a ses critères. Faites-les dans l'ordre ; C5 et C6 sont des défis.

Avant chaque tâche, posez-vous les deux questions du cours : **qui lit cette donnée ? qui la modifie ?** La réponse dit où vit l'état.

### C1 — Rechercher dans le fil

Un champ au-dessus du fil filtre les posts dont le texte contient la recherche.

Critères :

- Un seul nouvel état : le texte recherché. La liste filtrée est **calculée**, jamais stockée.
- La recherche ignore la casse et les espaces autour.
- Aucun résultat : un message qui reprend la recherche (« Aucun post ne contient « react » »).
- Le champ a un `<label>` (même visuellement masqué avec `sr-only`). Classes du kit : `FeedToolbar.css`.

### C2 — Trier : récents ou populaires

Deux boutons bascule, « Récents » et « Populaires », trient le fil.

Critères :

- Le mode de tri est typé avec une union : `type SortMode = "recent" | "popular"`.
- Le bouton actif porte `aria-pressed="true"` (le kit le met en valeur avec `.segmented__btn`).
- Le tri ne **mute** pas le tableau d'état. Indice : `.sort()` trie sur place ; cherchez `toSorted()` sur MDN, ou copiez d'abord le tableau.
- Recherche et tri se combinent.

### C3 — Suivre des comptes

Le bouton « Suivre » des suggestions bascule entre « Suivre » et « Suivi », et l'en-tête affiche « Vous suivez N comptes ».

Critères :

- L'état des abonnements est lu par l'en-tête **et** modifié par les suggestions : placez-le au bon endroit.
- Stockez des identifiants (`string[]`), pas des copies d'objets `User`.
- N est une valeur dérivée.
- Le bouton porte `aria-pressed` ; le kit gère son apparence (`.btn--outline[aria-pressed="true"]`).

### C4 — Poster au clavier

`Ctrl + Entrée` (ou `Cmd + Entrée` sur Mac) publie le post depuis la zone de texte.

Critères :

- Un handler `onKeyDown` typé avec `KeyboardEvent<HTMLTextAreaElement>`.
- La même validation que le bouton : ne dupliquez pas la logique de `handleSubmit`, extrayez-la dans une fonction.
- `Entrée` seul continue d'aller à la ligne.

### C5 — Défi : supprimer ses propres posts

Un bouton « Supprimer » apparaît sur les posts de l'utilisateur connecté, et seulement sur eux.

Critères :

- Rendu conditionnel : comparez `post.author.id` à `currentUser.id`.
- La suppression passe par `App`, propriétaire de la liste, avec un `filter` qui crée un nouveau tableau.
- Vérifiez que le like des autres posts reste au bon endroit après une suppression : c'est le test de vos `key`.

### C6 — Défi : un composant `Field` réutilisable

Un composant qui affiche un libellé, n'importe quel champ (passé en `children`), un message d'aide et un message d'erreur optionnels.

```tsx
<Field label="Votre message" hint="280 caractères maximum" error={error}>
  <textarea … />
</Field>
```

Critères :

- `children: ReactNode`, `hint` et `error` optionnels.
- L'erreur s'affiche avec `role="alert"`, seulement si elle existe.
- `NewPostForm` l'utilise, et vous pourriez le réutiliser dans un futur formulaire de connexion (jour 4).

---

## Avant de rendre

- [ ] `npm run build` et `npm run lint` passent.
- [ ] Aucun `any`, aucun `React.` sans import (`import type { … } from "react"`).
- [ ] Aucune mutation d'état : pas de `push`, de `splice`, de `sort()` ni d'affectation sur un objet d'état.
- [ ] Toute nouvelle valeur qui dépend de l'ancienne passe par `setX(prev => …)`.
- [ ] Aucune valeur dérivée stockée dans un état.
- [ ] Les keys sont des identifiants stables.
- [ ] Les boutons bascule ont `aria-pressed`, les champs ont un `<label>`.
- [ ] Commits réguliers, poussés sur GitHub.

Rendu : la branche `main` de votre dépôt `chirpy` à **[date et heure limites]**.

---

## Pièges fréquents

| Symptôme | Cause probable |
| --- | --- |
| L'écran ne se met pas à jour après un `setX` | L'objet ou le tableau a été muté : la référence est la même. |
| Un compteur n'avance que de 1 au lieu de N | Plusieurs `setX(x + 1)` dans le même rendu : utilisez `setX(prev => prev + 1)`. |
| `Type 'void' is not assignable to type 'MouseEventHandler…'` | `onClick={f(x)}` au lieu de `onClick={() => f(x)}`. |
| `Too many re-renders` | Un setter appelé pendant le rendu, souvent via `onClick={setX(…)}`. |
| Un « 0 » isolé dans la page | `{nombre && <… />}` : écrivez `{nombre > 0 && <… />}`. |
| Un champ ne se vide pas après l'envoi | Champ non contrôlé : il garde sa valeur DOM. Contrôlé : appelez `setContent("")`. |
| `A component is changing an uncontrolled input to be controlled` | `value` passe de `undefined` à une chaîne : initialisez l'état à `""`. |
| Une liste filtrée ne suit pas les nouveaux posts | Liste filtrée stockée dans un état : calculez-la à chaque rendu. |
| `useState([])` puis impossible d'ajouter un élément | Type inféré `never[]` : écrivez `useState<Post[]>([])`. |
