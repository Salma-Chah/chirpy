import type { User } from "../types";
import { UserRow } from "./UserRow";
import "./SuggestionList.css";

interface SuggestionListProps {
  users: User[];
  followedIds: string[];
  onToggleFollow: (userId: string) => void;
}

export function SuggestionList({
  users,
  followedIds,
  onToggleFollow,
}: SuggestionListProps) {
  return (
    <section className="suggestions" aria-labelledby="suggestions-title">
      <h2 id="suggestions-title" className="suggestions__title">
        Qui suivre
      </h2>
      <ul className="suggestions__list">
        {users.map((user) => (
          <li key={user.id}>
            <UserRow
              user={user}
              isFollowed={followedIds.includes(user.id)}
              onToggleFollow={() => onToggleFollow(user.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
