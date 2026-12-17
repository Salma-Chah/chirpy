import "./FeedToolbar.css";

// Tâches C1 (recherche), C2 (tri) et E3 (filtre favoris) : un composant contrôlé par App.
export type SortMode = "recent" | "popular";

interface FeedToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  sort: SortMode;
  onSortChange: (sort: SortMode) => void;
  favoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
}

export function FeedToolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
  favoritesOnly,
  onToggleFavoritesOnly,
}: FeedToolbarProps) {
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
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={sort === "recent"}
          onClick={() => onSortChange("recent")}
        >
          Récents
        </button>
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={sort === "popular"}
          onClick={() => onSortChange("popular")}
        >
          Populaires
        </button>
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={favoritesOnly}
          onClick={onToggleFavoritesOnly}
        >
          Favoris
        </button>
      </div>
    </div>
  );
}
