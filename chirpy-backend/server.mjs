import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.env.PORT ?? 3001);
const DELAY_MS = Number(process.env.DELAY_MS ?? 400);
const ALLOWED_ORIGIN = process.env.FRONTEND_ORIGIN ?? "http://127.0.0.1:3000";

// ---------------------------------------------------------------------------
// Utilisateurs (le mot de passe ne sort jamais du serveur : voir publicUser)
// ---------------------------------------------------------------------------
const users = [
  { id: "u-1", username: "alice", password: "alice123", displayName: "Alice Martin", avatarUrl: "", bio: "Dev front-end.", createdAt: "2026-12-01T08:00:00Z" },
  { id: "u-2", username: "bob", password: "bob123", displayName: "Bob Diallo", avatarUrl: "", bio: "Data engineer, café serré.", createdAt: "2026-12-02T08:00:00Z" },
  { id: "u-3", username: "chloe", password: "chloe123", displayName: "Chloé Nguyen", avatarUrl: "", bio: "UX designer. Les marges, c'est sacré.", createdAt: "2026-12-03T08:00:00Z" },
  { id: "u-4", username: "david", password: "david123", displayName: "David Petit", avatarUrl: "", bio: "Étudiant M2 MBDS.", createdAt: "2026-12-04T08:00:00Z" },
];

function publicUser(user) {
  const { password: _password, ...rest } = user;
  return rest;
}

function findUserById(id) {
  return users.find((u) => u.id === id) ?? null;
}

// Sessions de démonstration aléatoires, en mémoire (expiration de 7 jours).
const VALID_TOKENS = new Map();
function issueToken(user) {
  const token = crypto.randomBytes(32).toString("base64url");
  VALID_TOKENS.set(token, { userId: user.id, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  return token;
}

// ---------------------------------------------------------------------------
// Posts : likes et favoris sont stockés PAR UTILISATEUR (Set d'ids)
// ---------------------------------------------------------------------------
const [alice, bob, chloe, david] = users;

const seed = [
  { id: "p-15", author: alice, content: "TanStack Query remplace 30 lignes de useEffect par 8 lignes propres.", createdAt: "2026-12-16T11:20:00Z", likes: 19, comments: 4, likedByAlice: false, favByAlice: true },
  { id: "p-14", author: bob, content: "N'oubliez pas d'invalider ['posts'] dans onSuccess après une mutation.", createdAt: "2026-12-16T10:45:00Z", likes: 14, comments: 2, likedByAlice: true, favByAlice: false },
  { id: "p-13", author: chloe, content: "Un bon état de chargement rassure l'utilisateur pendant les 400 ms de latence.", createdAt: "2026-12-16T09:50:00Z", likes: 22, comments: 3, likedByAlice: false, favByAlice: true },
  { id: "p-12", author: david, content: "Les React Query Devtools montrent exactement quand une query passe stale.", createdAt: "2026-12-16T09:10:00Z", likes: 9, comments: 1, likedByAlice: false, favByAlice: false },
  { id: "p-11", author: alice, content: "Un seul fichier api/client.ts pour tous les fetch : plus jamais de res.ok oublié.", createdAt: "2026-12-15T18:30:00Z", likes: 31, comments: 5, likedByAlice: true, favByAlice: false },
  { id: "p-10", author: bob, content: "Mise à jour optimiste : le cœur réagit instantanément, et revient en arrière si ça échoue.", createdAt: "2026-12-15T17:15:00Z", likes: 27, comments: 2, likedByAlice: false, favByAlice: false },
  { id: "p-9", author: chloe, content: "aria-pressed sur les boutons bascule : style + accessibilité d'un seul coup.", createdAt: "2026-12-15T15:40:00Z", likes: 16, comments: 1, likedByAlice: false, favByAlice: false },
  { id: "p-8", author: david, content: "Zod valide côté client avant même d'envoyer la requête au serveur.", createdAt: "2026-12-15T14:00:00Z", likes: 11, comments: 0, likedByAlice: false, favByAlice: false },
  { id: "p-7", author: alice, content: "StrictMode annule la première requête en dev : vérifiez l'onglet Réseau !", createdAt: "2026-12-15T11:25:00Z", likes: 15, comments: 2, likedByAlice: false, favByAlice: false },
  { id: "p-6", author: bob, content: "Ne jamais commiter .env.local : les tokens restent en local.", createdAt: "2026-12-15T09:05:00Z", likes: 20, comments: 1, likedByAlice: false, favByAlice: false },
  { id: "p-5", author: alice, content: "Rappel : une key stable, pas l'index.", createdAt: "2026-12-14T15:20:00Z", likes: 12, comments: 1, likedByAlice: false, favByAlice: false },
  { id: "p-4", author: david, content: "npm run build passe du premier coup. Je n'y crois pas.", createdAt: "2026-12-14T13:05:00Z", likes: 25, comments: 5, likedByAlice: false, favByAlice: false },
  { id: "p-3", author: chloe, content: "Un composant, une responsabilité. Le reste, c'est de la composition.", createdAt: "2026-12-14T10:45:00Z", likes: 18, comments: 2, likedByAlice: false, favByAlice: false },
  { id: "p-2", author: bob, content: "JSX, c'est juste du JavaScript.", createdAt: "2026-12-14T09:10:00Z", likes: 7, comments: 0, likedByAlice: false, favByAlice: false },
  { id: "p-1", author: alice, content: "Premier post sur Chirpy !", createdAt: "2026-12-14T08:30:00Z", likes: 42, comments: 3, likedByAlice: true, favByAlice: false },
];

let posts = seed.map((s) => ({
  id: s.id,
  authorId: s.author.id,
  content: s.content,
  createdAt: s.createdAt,
  comments: s.comments,
  baseLikes: s.likes - (s.likedByAlice ? 1 : 0), // likes « historiques » d'utilisateurs fictifs
  likedBy: new Set(s.likedByAlice ? [alice.id] : []),
  favoritedBy: new Set(s.favByAlice ? [alice.id] : []),
}));

// Ce que voit un utilisateur donné (null = anonyme)
function postView(post, viewer) {
  const author = findUserById(post.authorId);
  return {
    id: post.id,
    author: author ? publicUser(author) : null,
    content: post.content,
    createdAt: post.createdAt,
    likes: post.baseLikes + post.likedBy.size,
    comments: post.comments,
    likedByMe: viewer ? post.likedBy.has(viewer.id) : false,
    favoritedByMe: viewer ? post.favoritedBy.has(viewer.id) : false,
  };
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS });
  res.end(data === undefined ? "" : JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("JSON invalide"));
      }
    });
    req.on("error", reject);
  });
}

function getAuthUser(req) {
  const header = req.headers.authorization ?? "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  const session = VALID_TOKENS.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    VALID_TOKENS.delete(token);
    return null;
  }
  return findUserById(session.userId);
}

// Mêmes règles que registerSchema du backend officiel
function validateRegister(body) {
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return { error: "L'identifiant doit faire 3 à 20 caractères (lettres, chiffres, _)" };
  }
  if (password.length < 6) return { error: "Le mot de passe doit faire au moins 6 caractères" };
  if (displayName.length < 1 || displayName.length > 40) {
    return { error: "Le nom affiché doit faire 1 à 40 caractères" };
  }
  return { username, password, displayName };
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  if (DELAY_MS > 0) await sleep(DELAY_MS);

  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const { pathname } = url;

  try {
    // POST /auth/login
    if (req.method === "POST" && pathname === "/auth/login") {
      const body = await readJsonBody(req);
      const user = users.find((u) => u.username === body.username && u.password === body.password);
      if (!user) return sendJson(res, 401, { error: "Identifiants invalides" });
      return sendJson(res, 200, { token: issueToken(user), user: publicUser(user) });
    }

    // POST /auth/register
    if (req.method === "POST" && pathname === "/auth/register") {
      const body = await readJsonBody(req);
      const v = validateRegister(body);
      if (v.error) return sendJson(res, 400, { error: v.error });
      if (users.some((u) => u.username.toLowerCase() === v.username.toLowerCase())) {
        return sendJson(res, 409, { error: "Nom d'utilisateur déjà pris" });
      }
      const user = {
        id: `u-${crypto.randomUUID().slice(0, 8)}`,
        username: v.username,
        password: v.password,
        displayName: v.displayName,
        avatarUrl: "",
        bio: "",
        createdAt: new Date().toISOString(),
      };
      users.push(user);
      return sendJson(res, 201, { token: issueToken(user), user: publicUser(user) });
    }

    // GET /auth/me
    if (req.method === "GET" && pathname === "/auth/me") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "Authentification requise" });
      return sendJson(res, 200, publicUser(user));
    }

    // GET /users/:id
    const userMatch = pathname.match(/^\/users\/([^/]+)$/);
    if (req.method === "GET" && userMatch) {
      const user = findUserById(userMatch[1]);
      if (!user) return sendJson(res, 404, { error: "Utilisateur introuvable" });
      return sendJson(res, 200, publicUser(user));
    }

    // GET /posts
    if (req.method === "GET" && pathname === "/posts") {
      const viewer = getAuthUser(req);
      if (req.headers.authorization && !viewer) return sendJson(res, 401, { error: "Session expirée" });
      return sendJson(res, 200, posts.map((p) => postView(p, viewer)));
    }

    // POST /posts
    if (req.method === "POST" && pathname === "/posts") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "Authentification requise" });
      const body = await readJsonBody(req);
      const content = typeof body.content === "string" ? body.content.trim() : "";
      if (!content || content.length > 280) {
        return sendJson(res, 400, { error: "Le contenu doit contenir entre 1 et 280 caractères" });
      }
      const post = {
        id: `p-${crypto.randomUUID().slice(0, 8)}`,
        authorId: user.id,
        content,
        createdAt: new Date().toISOString(),
        comments: 0,
        baseLikes: 0,
        likedBy: new Set(),
        favoritedBy: new Set(),
      };
      posts = [post, ...posts];
      return sendJson(res, 201, postView(post, user));
    }

    // POST /posts/:id/like  et  POST /posts/:id/favorite
    const toggleMatch = pathname.match(/^\/posts\/([^/]+)\/(like|favorite)$/);
    if (req.method === "POST" && toggleMatch) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "Authentification requise" });
      const post = posts.find((p) => p.id === toggleMatch[1]);
      if (!post) return sendJson(res, 404, { error: "Post introuvable" });
      const set = toggleMatch[2] === "like" ? post.likedBy : post.favoritedBy;
      if (set.has(user.id)) set.delete(user.id);
      else set.add(user.id);
      return sendJson(res, 200, postView(post, user));
    }

    // PATCH /posts/:id  et  DELETE /posts/:id
    const postMatch = pathname.match(/^\/posts\/([^/]+)$/);
    if ((req.method === "PATCH" || req.method === "DELETE") && postMatch) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "Authentification requise" });
      const post = posts.find((p) => p.id === postMatch[1]);
      if (!post) return sendJson(res, 404, { error: "Post introuvable" });

      if (req.method === "DELETE") {
        if (post.authorId !== user.id) {
          return sendJson(res, 403, { error: "Vous ne pouvez supprimer que vos propres posts" });
        }
        posts = posts.filter((p) => p.id !== post.id);
        return sendJson(res, 204);
      }

      if (post.authorId !== user.id) {
        return sendJson(res, 403, { error: "Vous ne pouvez modifier que vos propres posts" });
      }
      const body = await readJsonBody(req);
      const content = typeof body.content === "string" ? body.content.trim() : "";
      if (!content || content.length > 280) {
        return sendJson(res, 400, { error: "Le contenu doit contenir entre 1 et 280 caractères" });
      }
      post.content = content;
      return sendJson(res, 200, postView(post, user));
    }

    sendJson(res, 404, { error: "Route introuvable" });
  } catch (err) {
    sendJson(res, 400, { error: err instanceof Error ? err.message : "Requête invalide" });
  }
});

server.listen(PORT, "localhost", () => {
  console.log(`Chirpy backend ready on http://localhost:${PORT} (DELAY_MS=${DELAY_MS})`);
});
