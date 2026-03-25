import { useState, useEffect } from "react";
import { SCROLL_THRESHOLD } from "../constants/feed";

export function useScrollNotification() {
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [isScrollDown, setIsScrollDown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > SCROLL_THRESHOLD;
      setIsScrollDown(scrolled);

      if (!scrolled) {
        setNewPostsCount(0);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const incrementNewPosts = () => {
    setNewPostsCount((prev) => prev + 1);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setNewPostsCount(0);
  };

  return {
    newPostsCount,
    isScrollDown,
    incrementNewPosts,
    scrollToTop,
  };
}
