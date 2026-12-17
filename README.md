# Chirpy — TP jours 1 à 4

Projet React + TypeScript — M2 MBDS. Le jour 4 ajoute des pages avec React Router, l'authentification via le backend et la gestion de session avec Context et useReducer.

## Démarrer

Prérequis : Node.js 22.22 ou plus récent (Node 24 recommandé) et npm.

```bash
npm ci
npm run build
npm run lint
```

Dans un premier terminal, depuis la racine :

```bash
npm --prefix chirpy-backend run dev
```

Dans un second terminal :

```bash
npm run dev
```

Ouvrir http://localhost:5173. L'API écoute sur http://localhost:3001. Facultatif : copier `.env.example` en `.env.local` si l'adresse de l'API doit changer. Aucun jeton de développement n'est requis.

Comptes fictifs du backend : alice / alice123 et bob / bob123. Il est aussi possible de créer un compte.

## Fonctionnalités

- Fil connecté au serveur : création, édition, suppression de ses posts, likes, favoris, recherche et tri.
- Données du serveur gérées par TanStack Query et invalidation du cache après les mutations.
- Connexion, inscription, déconnexion, restauration de session après F5, protection des routes et retour à la page demandée.
- Profils par nom d'utilisateur avec statistiques dérivées ; auteur et suggestions cliquables.
- Validation Zod côté client et validation côté serveur, erreurs par champ et erreurs HTTP affichées.
- Bonus du jour 4 : déconnexion après un 401, liens actifs et page 404.
- Les abonnements sont un état local d'interface, car le backend ne propose pas de route pour cette fonction.

Le backend inclus est une **simulation locale pédagogique**, pas un serveur de production : utilisateurs fictifs, sessions aléatoires conservées en mémoire, données réinitialisées lorsque le backend redémarre. Ne pas y saisir de véritables mots de passe.

## Documents et exercices

- [Jour 2 : énoncé](docs/jour-2/README.md) · [correction](docs/jour-2/CORRECTION.md).
- [Jour 3 : énoncé](docs/jour-3/ENONCE.md) · [correction de référence](docs/jour-3/CORRECTION.md).
- [Jour 4 : énoncé](docs/jour-4/ENONCE.md).
- Les exercices courts précédents sont conservés dans `src/exercices`.

Le hook `usePostsV1` est conservé pour comparer useEffect à TanStack Query ; l'application utilise `usePosts`.

### Test de parcours (facultatif)

En plus de la compilation et du lint, le script `tests/smoke_ui.py` vérifie les parcours principaux dans Chromium. Avec le backend et Vite lancés et des données de démonstration réinitialisées :

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/smoke_ui.py
```

Le test crée un compte fictif et manipule un post de test ; le backend étant en mémoire, il suffit de le redémarrer pour repartir du seed.
