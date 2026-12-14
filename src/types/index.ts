export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string; // chaîne vide = pas d'image, on affichera les initiales
  bio: string;
}

interface PostBase {
  id: string;
  author: User;
  content: string;
  createdAt: string; // date ISO 8601, ex. "2026-12-14T08:30:00Z"
  likes: number;
  comments: number;
}

export interface TextPost extends PostBase {
  kind: "text";
}

export interface ImagePost extends PostBase {
  kind: "image";
  imageUrl: string;
  imageAlt?: string;
}

export type Post = TextPost | ImagePost;
