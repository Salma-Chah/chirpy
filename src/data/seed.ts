import type { Post, User } from "../types";

const alice: User = {
  id: "u-1",
  username: "alice",
  displayName: "Alice Martin",
  avatarUrl: "",
  bio: "Dev front-end.",
};

const bob: User = {
  id: "u-2",
  username: "bob",
  displayName: "Bob Diallo",
  avatarUrl: "",
  bio: "Data engineer, café serré.",
};

const chloe: User = {
  id: "u-3",
  username: "chloe",
  displayName: "Chloé Bernard",
  avatarUrl: "",
  bio: "Architecte cloud & fan de TypeScript.",
};

const david: User = {
  id: "u-4",
  username: "david",
  displayName: "David Morel",
  avatarUrl: "",
  bio: "Designer UI/UX, amateur de typographie.",
};

export const users: User[] = [alice, bob, chloe, david];

export const posts: Post[] = [
  {
    id: "p-1",
    kind: "text",
    author: alice,
    content: "Premier post sur Chirpy !",
    createdAt: "2026-12-14T08:30:00Z",
    likes: 42,
    comments: 3,
  },
  {
    id: "p-2",
    kind: "text",
    author: bob,
    content: "JSX, c'est juste du JavaScript.",
    createdAt: "2026-12-14T09:10:00Z",
    likes: 7,
    comments: 0,
  },
  {
    id: "p-3",
    kind: "text",
    author: chloe,
    content:
      "Un composant par fichier, des props bien typées et zéro any : la base d'un projet React maintenable.",
    createdAt: "2026-12-13T16:45:00Z",
    likes: 19,
    comments: 5,
  },
  {
    id: "p-4",
    kind: "image",
    author: david,
    content:
      "On vient de finaliser la maquette de Chirpy : trois zones, une grille claire et des cartes bien aérées.",
    imageUrl: "/chirpy-mockup.svg",
    imageAlt: "Aperçu de la maquette en trois zones de Chirpy",
    createdAt: "2026-12-11T14:20:00Z",
    likes: 28,
    comments: 4,
  },
  {
    id: "p-5",
    kind: "text",
    author: alice,
    content:
      "Rappel du jour : n'oubliez pas la prop key sur vos listes .map(), React vous remerciera.",
    createdAt: "2026-12-14T10:50:00Z",
    likes: 15,
    comments: 2,
  },
];
