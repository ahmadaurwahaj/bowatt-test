import { useState, useRef, useEffect } from "react";
import type { Post } from "../types/post.types";
import { Badge } from "./ui/badge";
import { formatPostDate } from "../lib/format-post-date";
import ImageSlider from "./image-slider";

interface PostCardProps {
  post: Post;
  onTagClick?: (tag: string) => void;
}

export default function PostCard({ post, onTagClick }: PostCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const titleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = titleRef.current;
    if (el) {
      setIsOverflowing(el.scrollWidth > el.offsetWidth);
    }
  }, [post.title]);

  return (
    <article className="border-b bg-background">
      <div className="flex items-start gap-3 px-4 py-3.5">
        <div className="flex-1 min-w-0">
          <p
            ref={titleRef}
            className={`text-lg leading-snug font-semibold ${
              expanded ? "wrap-break-word" : "truncate"
            }`}
          >
            {post.title}
          </p>
          {isOverflowing && (
            <button
              onClick={() => setExpanded((prev) => !prev)}
              className="text-xs text-muted-foreground hover:text-foreground mt-1"
            >
              {expanded ? "less" : "more"}
            </button>
          )}
        </div>
        <time className="text-xs text-muted-foreground shrink-0 pt-1">
          {formatPostDate(post.created_at)}
        </time>
      </div>
      <ImageSlider images={post.images} title={post.title} />
      <div className="px-4 py-2.5 space-y-1">
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge
                key={tag.id}
                className="cursor-pointer text-xs bg-black/10 text-foreground hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 transition-colors border-0"
                onClick={() => onTagClick?.(tag.name)}
              >
                #{tag.name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
