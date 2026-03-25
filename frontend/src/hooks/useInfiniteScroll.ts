import { useState, useRef, useEffect, useCallback } from "react";
import { INTERSECTION_THRESHOLD } from "../constants/feed";

export function useInfiniteScroll(
  onLoadMore: (cursor: string) => Promise<string | null>,
  loading: boolean
) {
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const observerTarget = useRef<HTMLDivElement>(null);

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor) return;
    const newCursor = await onLoadMore(nextCursor);
    setNextCursor(newCursor);
  }, [nextCursor, onLoadMore]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextCursor && !loading) {
          handleLoadMore();
        }
      },
      { threshold: INTERSECTION_THRESHOLD }
    );

    const target = observerTarget.current;
    if (target) {
      observer.observe(target);
    }

    return () => {
      if (target) {
        observer.unobserve(target);
      }
    };
  }, [nextCursor, loading, handleLoadMore]);

  const setInitialCursor = useCallback((cursor: string | null) => {
    setNextCursor(cursor);
  }, []);

  return {
    nextCursor,
    setNextCursor: setInitialCursor,
    observerTarget,
    hasMore: nextCursor !== null,
  };
}
