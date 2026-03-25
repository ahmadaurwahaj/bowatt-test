import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Feed from "../../pages/Feed";

const { socketListeners } = vi.hoisted(() => ({
  socketListeners: {} as Record<string, (...args: unknown[]) => void>,
}));

vi.mock("../../lib/api", () => ({
  fetchFeed: vi.fn(),
}));

vi.mock("../../services/socket", () => ({
  connectSocket: vi.fn(() => ({
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      socketListeners[event] = handler;
    }),
  })),
  disconnectSocket: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock("../../components/post-card", () => ({
  default: ({
    post,
    onTagClick,
  }: {
    post: { id: string; title: string };
    onTagClick?: (tag: string) => void;
  }) => (
    <div data-testid={`post-${post.id}`}>
      {post.title}
      <button
        data-testid={`tag-click-${post.id}`}
        onClick={() => onTagClick?.("cat")}
      >
        tag
      </button>
    </div>
  ),
}));

vi.mock("../../components/tag-filter", () => ({
  default: ({
    handleSearch,
    searchInput,
    setSearchInput,
    activeTags,
    clearFilter,
    clearTag,
  }: {
    handleSearch: (e: React.FormEvent) => void;
    searchInput: string;
    setSearchInput: (v: string) => void;
    activeTags: string[];
    clearFilter: () => void;
    clearTag: (t: string) => void;
  }) => (
    <div data-testid="tag-filter">
      <form onSubmit={handleSearch}>
        <input
          data-testid="search-input"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" data-testid="search-btn">
          Search
        </button>
      </form>
      {activeTags.map((tag) => (
        <span key={tag} data-testid={`active-tag-${tag}`}>
          #{tag}
          <button
            data-testid={`remove-tag-${tag}`}
            onClick={() => clearTag(tag)}
          >
            x
          </button>
        </span>
      ))}
      {activeTags.length > 0 && (
        <button data-testid="clear-all" onClick={clearFilter}>
          Clear all
        </button>
      )}
    </div>
  ),
}));

import { fetchFeed } from "../../lib/api";
import { connectSocket, disconnectSocket } from "../../services/socket";

const mockFetchFeed = vi.mocked(fetchFeed);
const mockConnectSocket = vi.mocked(connectSocket);
const mockDisconnectSocket = vi.mocked(disconnectSocket);

function renderFeed(tag?: string) {
  return render(
    <MemoryRouter initialEntries={[tag ? `/?tag=${tag}` : "/"]}>
      <Feed />
    </MemoryRouter>,
  );
}

const POSTS = [
  {
    id: "1",
    title: "Cat post",
    tags: [{ id: 1, name: "cat" }],
    images: [{ id: 1, image_filename: "cat.jpg" }],
    created_at: "2026-03-25T00:00:00.000Z",
  },
  {
    id: "2",
    title: "Dog post",
    tags: [{ id: 2, name: "dog" }],
    images: [{ id: 2, image_filename: "dog.jpg" }],
    created_at: "2026-03-25T00:00:00.000Z",
  },
];

describe("Feed - rendering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchFeed.mockResolvedValue({ data: [], nextCursor: null });
  });

  it("shows an empty state when the feed has no posts", async () => {
    renderFeed();

    await waitFor(() => {
      expect(
        screen.getByText("No posts yet. Be the first to share!"),
      ).toBeInTheDocument();
    });
  });

  it("renders each post returned by the API", async () => {
    mockFetchFeed.mockResolvedValue({ data: POSTS, nextCursor: null });
    renderFeed();

    await waitFor(() => {
      expect(screen.getByTestId("post-1")).toHaveTextContent("Cat post");
      expect(screen.getByTestId("post-2")).toHaveTextContent("Dog post");
    });
  });
});

describe("Feed - API integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchFeed.mockResolvedValue({ data: [], nextCursor: null });
  });

  it("calls fetchFeed without tags when no filter is active", async () => {
    renderFeed();

    await waitFor(() => {
      expect(mockFetchFeed).toHaveBeenCalledWith(5, undefined, undefined);
    });
  });

  it("passes a single tag from the URL to fetchFeed", async () => {
    renderFeed("cat");

    await waitFor(() => {
      expect(mockFetchFeed).toHaveBeenCalledWith(5, undefined, "cat");
    });
  });

  it("passes comma-separated tags from the URL to fetchFeed", async () => {
    renderFeed("cat,dog");

    await waitFor(() => {
      expect(mockFetchFeed).toHaveBeenCalledWith(5, undefined, "cat,dog");
    });
  });
});

describe("Feed - multi-tag filtering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchFeed.mockResolvedValue({ data: [], nextCursor: null });
  });

  it("adds a tag when the user submits the search form", async () => {
    const user = userEvent.setup();
    renderFeed();

    await waitFor(() => {
      expect(screen.getByTestId("search-input")).toBeInTheDocument();
    });

    await user.type(screen.getByTestId("search-input"), "cat");
    await user.click(screen.getByTestId("search-btn"));

    await waitFor(() => {
      expect(screen.getByTestId("active-tag-cat")).toBeInTheDocument();
    });
  });

  it("accumulates tags from successive searches", async () => {
    const user = userEvent.setup();
    renderFeed();

    await waitFor(() => {
      expect(screen.getByTestId("search-input")).toBeInTheDocument();
    });

    await user.type(screen.getByTestId("search-input"), "cat");
    await user.click(screen.getByTestId("search-btn"));

    await waitFor(() => {
      expect(screen.getByTestId("active-tag-cat")).toBeInTheDocument();
    });

    await user.type(screen.getByTestId("search-input"), "dog");
    await user.click(screen.getByTestId("search-btn"));

    await waitFor(() => {
      expect(screen.getByTestId("active-tag-cat")).toBeInTheDocument();
      expect(screen.getByTestId("active-tag-dog")).toBeInTheDocument();
    });
  });

  it("does not duplicate a tag that is already active", async () => {
    const user = userEvent.setup();
    renderFeed("cat");

    await waitFor(() => {
      expect(screen.getByTestId("active-tag-cat")).toBeInTheDocument();
    });

    await user.type(screen.getByTestId("search-input"), "cat");
    await user.click(screen.getByTestId("search-btn"));

    await waitFor(() => {
      expect(screen.getAllByTestId("active-tag-cat")).toHaveLength(1);
    });
  });

  it("removes a single tag while keeping the rest", async () => {
    const user = userEvent.setup();
    renderFeed("cat,dog");

    await waitFor(() => {
      expect(screen.getByTestId("active-tag-cat")).toBeInTheDocument();
      expect(screen.getByTestId("active-tag-dog")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("remove-tag-cat"));

    await waitFor(() => {
      expect(screen.queryByTestId("active-tag-cat")).not.toBeInTheDocument();
      expect(screen.getByTestId("active-tag-dog")).toBeInTheDocument();
    });
  });

  it("clears every active tag at once", async () => {
    const user = userEvent.setup();
    renderFeed("cat,dog");

    await waitFor(() => {
      expect(screen.getByTestId("clear-all")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("clear-all"));

    await waitFor(() => {
      expect(screen.queryByTestId("active-tag-cat")).not.toBeInTheDocument();
      expect(screen.queryByTestId("active-tag-dog")).not.toBeInTheDocument();
    });
  });

  it("toggles a tag on via PostCard onTagClick", async () => {
    const user = userEvent.setup();
    mockFetchFeed.mockResolvedValue({ data: POSTS, nextCursor: null });
    renderFeed();

    await waitFor(() => {
      expect(screen.getByTestId("tag-click-1")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("tag-click-1"));

    await waitFor(() => {
      expect(screen.getByTestId("active-tag-cat")).toBeInTheDocument();
    });
  });
});

describe("Feed - empty-state messages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchFeed.mockResolvedValue({ data: [], nextCursor: null });
  });

  it("shows singular tag message when filtering by one tag", async () => {
    renderFeed("cat");

    await waitFor(() => {
      expect(
        screen.getByText("No posts found with tag #cat"),
      ).toBeInTheDocument();
    });
  });

  it("shows plural tags message when filtering by multiple tags", async () => {
    renderFeed("cat,dog");

    await waitFor(() => {
      expect(
        screen.getByText("No posts found with tags #cat, #dog"),
      ).toBeInTheDocument();
    });
  });

  it("shows the generic empty message when no tags are active", async () => {
    renderFeed();

    await waitFor(() => {
      expect(
        screen.getByText("No posts yet. Be the first to share!"),
      ).toBeInTheDocument();
    });
  });
});

describe("Feed - socket.io", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(socketListeners).forEach((k) => delete socketListeners[k]);
    mockFetchFeed.mockResolvedValue({ data: [], nextCursor: null });
  });

  it("registers a newPost listener on mount", async () => {
    renderFeed();

    await waitFor(() => {
      expect(mockConnectSocket).toHaveBeenCalled();
      expect(socketListeners["newPost"]).toBeDefined();
    });
  });

  it("calls disconnectSocket on unmount", async () => {
    const { unmount } = renderFeed();

    await waitFor(() => {
      expect(mockConnectSocket).toHaveBeenCalled();
    });

    unmount();
    expect(mockDisconnectSocket).toHaveBeenCalled();
  });

  it("prepends a new post when the socket emits newPost", async () => {
    mockFetchFeed.mockResolvedValue({ data: POSTS, nextCursor: null });
    renderFeed();

    await waitFor(() => {
      expect(screen.getByTestId("post-1")).toBeInTheDocument();
    });

    const newPost = {
      id: "99",
      title: "Socket post",
      tags: [],
      images: [],
      created_at: "2026-03-25T12:00:00.000Z",
    };

    act(() => {
      socketListeners["newPost"](newPost);
    });

    await waitFor(() => {
      expect(screen.getByTestId("post-99")).toHaveTextContent("Socket post");
    });
  });

  it("shows a new post notification when a post arrives while scrolled down", async () => {
    renderFeed();

    await waitFor(() => {
      expect(mockConnectSocket).toHaveBeenCalled();
    });

    Object.defineProperty(window, "scrollY", {
      value: 300,
      configurable: true,
    });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    const newPost = {
      id: "100",
      title: "Notification post",
      tags: [],
      images: [],
      created_at: "2026-03-25T12:00:00.000Z",
    };

    act(() => {
      socketListeners["newPost"](newPost);
    });

    await waitFor(() => {
      expect(screen.getByText("1 new post")).toBeInTheDocument();
    });
  });
});
