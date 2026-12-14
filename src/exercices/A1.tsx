interface PostProps {
  content: string;
}

export function Post({ content }: PostProps) {
  return <div className="post">{content}</div>;
}
