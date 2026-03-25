import type { Post } from "./post.types";

export interface FeedResponse {
  posts: Post[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface WSMessage {
  type: string;
  data: Post;
}
