import { useState } from "react";
import type { Post } from "../types";

// 2.4 — Un seul état (query) et une liste filtrée dérivée à chaque rendu
export function SearchablePosts({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const results = posts.filter((p) =>
    p.content.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <label htmlFor="ex-2-4-search" className="sr-only">
        Rechercher
      </label>
      <input
        id="ex-2-4-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul>
        {results.map((p) => (
          <li key={p.id}>{p.content}</li>
        ))}
      </ul>
    </>
  );
}
