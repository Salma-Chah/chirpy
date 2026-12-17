import "./FeedToolbar.css";

// C1 (recherche) et C2 (tri) du jour 2, + E3 (filtre Favoris) du jour 3.
export type SortMode = "recent" | "popular" | "favorites";

interface FeedToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  sort: SortMode;
  onSortChange: (sort: SortMode) => void;
}

const MODES: { value: SortMode; label: string }[] = [
  { value: "recent", label: "Récents" },
  { value: "popular", label: "Populaires" },
  { value: "favorites", label: "Favoris" },
];

export function FeedToolbar({ query, onQueryChange, sort, onSortChange }: FeedToolbarProps) {
  return (
    <div className="feed-toolbar">
      <div className="search">
        <label htmlFor="search" className="sr-only">Rechercher dans le fil</label>
        <input
          id="search"
          type="search"
          className="search__input"
          placeholder="Rechercher…"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </div>
      <div className="segmented" role="group" aria-label="Trier et filtrer">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            className="segmented__btn"
            aria-pressed={sort === m.value}
            onClick={() => onSortChange(m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
