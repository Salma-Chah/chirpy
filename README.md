# Chirpy — TP jour 3 (React, M2 MBDS)
 
Fil d'actualité connecté à une API locale : chargement, recherche, tri, création, like optimiste, modification, suppression et favoris. Les exercices des jours précédents sont conservés dans `src/exercices` et leurs documents dans `docs/jour-2`.

## Lancement (Node.js 22.22+)
 
1. À la racine : `npm ci`.
2. Dans un terminal : `npm --prefix chirpy-backend run dev`.
3. Obtenir un jeton de développement en envoyant `POST http://localhost:3001/auth/login` avec `{"username":"alice","password":"alice123"}` et l'en-tête Content-Type: application/json.
4. Copier `.env.example` dans `.env.local` et renseigner VITE_DEV_TOKEN avec le jeton retourné. Ne jamais commiter ce fichier.
5. Dans un autre terminal : `npm run dev`, puis ouvrir http://localhost:5173.
 
Le backend pédagogique stocke ses données en mémoire : un rechargement du navigateur ne les efface pas, mais un redémarrage du backend les réinitialise. Utiliser uniquement les comptes fictifs.

## Vérifications

- `npm run build`
- `npm run lint`
- Consignes détaillées : [jour 3](docs/jour-3/ENONCE.md).
