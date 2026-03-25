import { useEffect } from "react";
import TagFilter from "../components/tag-filter";
import PostCard from "../components/post-card";
import { useTagFilter } from "../hooks/useTagFilter";
import { useScrollNotification } from "../hooks/useScrollNotification";
import { useFeedData } from "../hooks/useFeedData";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useRealtimeFeed } from "../hooks/useRealtimeFeed";

export default function Feed() {
  const {
    activeTags,
    searchInput,
    setSearchInput,
    handleSearch,
    clearFilter,
    clearTag,
    toggleTag,
  } = useTagFilter();

  const { newPostsCount, isScrollDown, incrementNewPosts, scrollToTop } =
    useScrollNotification();

  const { posts, loading, loadPosts, addPost, resetPosts } = useFeedData();

  const { nextCursor, setNextCursor, observerTarget } = useInfiniteScroll(
    async (cursor) => {
      const tags = activeTags.length > 0 ? activeTags.join(",") : undefined;
      return await loadPosts(cursor, tags, false);
    },
    loading,
  );

  useRealtimeFeed((post) => {
    addPost(post);
    if (isScrollDown) {
      incrementNewPosts();
    }
  });

  useEffect(() => {
    const loadInitialPosts = async () => {
      resetPosts();
      const tags = activeTags.length > 0 ? activeTags.join(",") : undefined;
      const cursor = await loadPosts(undefined, tags, true);
      setNextCursor(cursor);
    };

    loadInitialPosts();
  }, [activeTags, loadPosts, resetPosts, setNextCursor]);

  return (
    <div>
      {newPostsCount > 0 && isScrollDown && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top duration-300">
          <button
            onClick={scrollToTop}
            className="bg-background border border-border rounded-lg shadow-lg px-4 py-2 hover:bg-accent transition-colors cursor-pointer flex items-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m18 15-6-6-6 6" />
            </svg>
            <span className="font-medium">
              {newPostsCount === 1
                ? "1 new post"
                : `${newPostsCount} new posts`}
            </span>
          </button>
        </div>
      )}

      <TagFilter
        handleSearch={handleSearch}
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        activeTags={activeTags}
        clearFilter={clearFilter}
        clearTag={clearTag}
      />

      {posts.length === 0 && !loading ? (
        <div className="py-20 text-center">
          <p className="text-lg text-muted-foreground">
            {activeTags.length > 0
              ? `No posts found with tag${activeTags.length > 1 ? "s" : ""} #${activeTags.join(", #")}`
              : "No posts yet. Be the first to share!"}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-8">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onTagClick={toggleTag} />
            ))}
          </div>

          {nextCursor && (
            <div ref={observerTarget} className="py-8 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
