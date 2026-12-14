import "./PostImageBody.css";

interface PostImageBodyProps {
  content: string;
  imageUrl: string;
  imageAlt?: string;
}

export function PostImageBody({
  content,
  imageUrl,
  imageAlt = "",
}: PostImageBodyProps) {
  return (
    <div className="post-image-body">
      <p className="post-image-body__text">{content}</p>
      <img
        className="post-image-body__img"
        src={imageUrl}
        alt={imageAlt}
        loading="lazy"
      />
    </div>
  );
}
