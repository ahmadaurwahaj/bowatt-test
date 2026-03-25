import { useState, useCallback } from "react";
import { toast } from "sonner";
import { fetchFeed } from "../lib/api";
import { LIMIT } from "../constants/feed";
import type { Post } from "../types/post.types";

export function useFeedData() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  const loadPosts = useCallback(
    async (
      cursor?: string,
      tags?: string,
      reset = false
    ): Promise<string | null> => {
      setLoading(true);
      try {
        const response = await fetchFeed(LIMIT, cursor, tags);
        const incoming = response.data || [];
        setPosts((prev) => (reset ? incoming : [...prev, ...incoming]));
        return response.nextCursor;
      } catch (err) {
        console.error("failed to load feed", err);
        toast.error("Failed to load feed. Please try again.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const addPost = useCallback((post: Post) => {
    setPosts((prev) => [post, ...prev]);
  }, []);

  const resetPosts = useCallback(() => {
    setPosts([]);
  }, []);

  return {
    posts,
    loading,
    loadPosts,
    addPost,
    resetPosts,
  };
}
