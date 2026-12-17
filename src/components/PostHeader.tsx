import { Link } from "react-router";
import type { User } from "../types";
import { formatFullDate, formatRelativeTime } from "../utils/date";
import { Avatar } from "./Avatar";

interface PostHeaderProps {
  author: User;
  createdAt: string;
}

export function PostHeader({ author, createdAt }: PostHeaderProps) {
  return (
    <div className="post-card__header">
      <Avatar user={author} />
      <div className="post-card__meta">
        {/* E2 : le nom de l'auteur mène à son profil */}
        <Link to={`/profile/${author.username}`} className="post-card__name">
          {author.displayName}
        </Link>
        <span className="post-card__sub">
          @{author.username} ·{" "}
          <time dateTime={createdAt} title={formatFullDate(createdAt)}>
            {formatRelativeTime(createdAt)}
          </time>
        </span>
      </div>
    </div>
  );
}
