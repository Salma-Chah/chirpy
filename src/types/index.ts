// Jour 3 : ces types décrivent ce que renvoie le backend (PublicUser et PostView côté serveur).
// La source de vérité n'est plus src/data/seed.ts mais l'API.

export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  createdAt: string; // date ISO 8601
}

export interface Post {
  id: string;
  author: User; // objet complet, pas un identifiant
  content: string;
  createdAt: string; // date ISO 8601
  likes: number;
  likedByMe: boolean; // calculé par le serveur à partir du token
  favoritedByMe: boolean; // E3 (route ajoutée au backend pour le jour 3)
}
