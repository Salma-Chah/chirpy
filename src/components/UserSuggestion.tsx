import type { User } from "../types";
import { Avatar } from "./Avatar";
import "./UserSuggestion.css";

interface UserSuggestionProps {
  user: User;
}

export function UserSuggestion({ user }: UserSuggestionProps) {
  return (
    <li className="user-suggestion">
      <Avatar user={user} size={40} />
      <div className="user-suggestion__info">
        <strong className="user-suggestion__name">{user.displayName}</strong>
        <span className="user-suggestion__username">@{user.username}</span>
      </div>
      <button type="button" className="user-suggestion__follow">
        Suivre
      </button>
    </li>
  );
}
