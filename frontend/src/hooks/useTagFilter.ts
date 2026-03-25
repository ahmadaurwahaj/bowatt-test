import { useState, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export function useTagFilter() {
  const [searchInput, setSearchInput] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  
  const activeTags = useMemo(
    () => (searchParams.get("tag") || "").split(",").filter(Boolean),
    [searchParams]
  );

  const handleSearch = useCallback(
    (e: { preventDefault: () => void }) => {
      e.preventDefault();
      const trimmed = searchInput.trim().toLowerCase();
      if (!trimmed) return;
      const next = activeTags.includes(trimmed)
        ? activeTags
        : [...activeTags, trimmed];
      setSearchParams({ tag: next.join(",") });
      setSearchInput("");
    },
    [searchInput, activeTags, setSearchParams]
  );

  const clearFilter = useCallback(() => {
    setSearchParams({});
    setSearchInput("");
  }, [setSearchParams]);

  const clearTag = useCallback(
    (tag: string) => {
      const next = activeTags.filter((t) => t !== tag);
      if (next.length > 0) {
        setSearchParams({ tag: next.join(",") });
      } else {
        setSearchParams({});
      }
    },
    [activeTags, setSearchParams]
  );

  const toggleTag = useCallback(
    (tag: string) => {
      const next = activeTags.includes(tag)
        ? activeTags.filter((t) => t !== tag)
        : [...activeTags, tag];
      if (next.length > 0) {
        setSearchParams({ tag: next.join(",") });
      } else {
        setSearchParams({});
      }
    },
    [activeTags, setSearchParams]
  );

  return {
    activeTags,
    searchInput,
    setSearchInput,
    handleSearch,
    clearFilter,
    clearTag,
    toggleTag,
  };
}
