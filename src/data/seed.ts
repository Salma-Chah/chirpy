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
  displayName: "Chloé Nguyen",
  avatarUrl: "",
  bio: "UX designer. Les marges, c'est sacré.",
};

const david: User = {
  id: "u-4",
  username: "david",
  displayName: "David Petit",
  avatarUrl: "",
  bio: "Étudiant M2 MBDS.",
};

export const users: User[] = [alice, bob, chloe, david];

export const currentUser: User = david;

// Du plus récent au plus ancien, comme un vrai fil d'actualité.
export const posts: Post[] = [
  {
    id: "p-5",
    author: alice,
    content: "Rappel : une key stable, pas l'index.",
    createdAt: "2026-12-14T15:20:00Z",
    likes: 12,
    comments: 1,
    likedByMe: true,
  },
  {
    id: "p-4",
    author: david,
    content: "npm run build passe du premier coup. Je n'y crois pas.",
    createdAt: "2026-12-14T13:05:00Z",
    likes: 25,
    comments: 5,
    likedByMe: false,
  },
  {
    id: "p-3",
    author: chloe,
    content: "Un composant, une responsabilité. Le reste, c'est de la composition.",
    createdAt: "2026-12-14T10:45:00Z",
    likes: 18,
    comments: 2,
    likedByMe: false,
  },
  {
    id: "p-2",
    author: bob,
    content: "JSX, c'est juste du JavaScript.",
    createdAt: "2026-12-14T09:10:00Z",
    likes: 7,
    comments: 0,
    likedByMe: false,
  },
  {
    id: "p-1",
    author: alice,
    content: "Premier post sur Chirpy !",
    createdAt: "2026-12-14T08:30:00Z",
    likes: 42,
    comments: 3,
    likedByMe: true,
  },
];
