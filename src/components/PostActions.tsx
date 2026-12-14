import "./PostActions.css";

interface PostActionsProps {
  likes: number;
  comments: number;
}

export function PostActions({ likes, comments }: PostActionsProps) {
  return (
    <footer className="post-actions">
      <button type="button" className="post-actions__btn">
        ♥ {likes}
      </button>
      <button type="button" className="post-actions__btn">
        💬 {comments}
      </button>
    </footer>
  );
}
