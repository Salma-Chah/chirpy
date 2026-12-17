import { Link } from "react-router";
import type { User } from "../types";
import { Avatar } from "./Avatar";

interface UserRowProps {
  user: User;
  isFollowed: boolean;
  onToggleFollow: () => void;
}

export function UserRow({ user, isFollowed, onToggleFollow }: UserRowProps) {
  return (
    <div className="user-row">
      <Avatar user={user} size={40} />
      <div className="user-row__meta">
        {/* E3 : le nom mène au profil */}
        <Link to={`/profile/${user.username}`} className="user-row__name">
          {user.displayName}
        </Link>
        <span className="user-row__handle">@{user.username}</span>
      </div>
      <button
        type="button"
        className="btn btn--outline btn--sm"
        aria-pressed={isFollowed}
        onClick={onToggleFollow}
      >
        {isFollowed ? "Suivi" : "Suivre"}
      </button>
    </div>
  );
}
