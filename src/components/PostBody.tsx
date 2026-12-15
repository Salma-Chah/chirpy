interface PostBodyProps {
  content: string;
}

export function PostBody({ content }: PostBodyProps) {
  return <p className="post-card__body">{content}</p>;
}
