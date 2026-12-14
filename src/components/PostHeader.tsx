import type { User } from "../types";
import { Avatar } from "./Avatar";

interface PostHeaderProps {
  author: User;
  createdAt: string;
}

export function PostHeader({ author, createdAt }: PostHeaderProps) {
  const formattedDate = new Date(createdAt).toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <header className="post-header">
      <Avatar user={author} size={44} />
      <div className="post-header__meta">
        <div className="post-header__identity">
          <strong className="post-header__name">{author.displayName}</strong>
          <span className="post-header__username">@{author.username}</span>
        </div>
        <time className="post-header__date" dateTime={createdAt}>
          {formattedDate}
        </time>
      </div>
    </header>
  );
}
