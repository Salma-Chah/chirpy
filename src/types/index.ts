export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string; // chaîne vide = pas d'image, on affiche les initiales
  bio: string;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  createdAt: string; // date ISO 8601, ex. "2026-12-14T08:30:00Z"
  likes: number;
  comments: number;
  likedByMe: boolean;
}

export type SortMode = "recent" | "popular";
