import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

vi.mock("axios", () => {
  const instance = { get: vi.fn(), post: vi.fn() };
  return { default: { create: vi.fn(() => instance) } };
});

function api() {
  return (axios.create as ReturnType<typeof vi.fn>).mock.results[0].value as {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
}

function fakePost(overrides = {}) {
  return {
    id: "aaaa-bbbb-cccc",
    title: "Sunset photo",
    created_at: "2026-03-24T10:30:00.000Z",
    images: [{ id: 1, image_filename: "sunset.jpg" }],
    tags: [{ id: 1, name: "nature" }],
    ...overrides,
  };
}

describe("uploadPost", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("hits POST /uploads with the given FormData", async () => {
    const { uploadPost } = await import("../api");
    api().post.mockResolvedValueOnce({ data: fakePost() });

    const fd = new FormData();
    fd.append("title", "Sunset photo");
    fd.append("images", new Blob(["px"]), "sunset.jpg");

    await uploadPost(fd);

    expect(api().post).toHaveBeenCalledWith("/uploads", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  });

  it("returns the created post from the response body", async () => {
    const { uploadPost } = await import("../api");
    const post = fakePost();
    api().post.mockResolvedValueOnce({ data: post });

    const fd = new FormData();
    fd.append("title", post.title);
    fd.append("images", new Blob(["px"]), "img.jpg");

    const result = await uploadPost(fd);
    expect(result).toEqual(post);
  });

  it("sends tags as a comma-separated string", async () => {
    const { uploadPost } = await import("../api");
    api().post.mockResolvedValueOnce({ data: fakePost() });

    const fd = new FormData();
    fd.append("title", "Tagged");
    fd.append("tags", "cat,dog,fun");
    fd.append("images", new Blob(["px"]), "img.jpg");
    await uploadPost(fd);

    const sent = api().post.mock.calls[0][1] as FormData;
    expect(sent.get("tags")).toBe("cat,dog,fun");
  });

  it("attaches multiple image blobs under the 'images' key", async () => {
    const { uploadPost } = await import("../api");
    api().post.mockResolvedValueOnce({ data: fakePost() });

    const fd = new FormData();
    fd.append("title", "Gallery");
    fd.append("images", new Blob(["a"]), "a.jpg");
    fd.append("images", new Blob(["b"]), "b.jpg");
    fd.append("images", new Blob(["c"]), "c.jpg");
    await uploadPost(fd);

    const sent = api().post.mock.calls[0][1] as FormData;
    expect(sent.getAll("images")).toHaveLength(3);
  });

  it("rejects when the server returns 400", async () => {
    const { uploadPost } = await import("../api");
    const error = {
      response: { status: 400, data: { message: "title is required" } },
    };
    api().post.mockRejectedValueOnce(error);

    const fd = new FormData();
    fd.append("images", new Blob(["px"]), "img.jpg");

    await expect(uploadPost(fd)).rejects.toEqual(error);
  });

  it("rejects on network failure", async () => {
    const { uploadPost } = await import("../api");
    api().post.mockRejectedValueOnce(new Error("Network Error"));

    const fd = new FormData();
    fd.append("title", "Offline");
    fd.append("images", new Blob(["px"]), "img.jpg");

    await expect(uploadPost(fd)).rejects.toThrow("Network Error");
  });
});

describe("fetchFeed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  const emptyPage = { data: [], nextCursor: null };

  it("sends GET /posts with only the limit when no optional params given", async () => {
    const { fetchFeed } = await import("../api");
    api().get.mockResolvedValueOnce({ data: emptyPage });

    await fetchFeed(10);

    expect(api().get).toHaveBeenCalledWith("/posts", {
      params: { limit: 10 },
    });
  });

  it("includes a single tag in query params", async () => {
    const { fetchFeed } = await import("../api");
    api().get.mockResolvedValueOnce({ data: emptyPage });

    await fetchFeed(5, undefined, "cat");

    expect(api().get).toHaveBeenCalledWith("/posts", {
      params: { limit: 5, tags: "cat" },
    });
  });

  it("sends comma-separated tags for multi-tag filtering", async () => {
    const { fetchFeed } = await import("../api");
    api().get.mockResolvedValueOnce({ data: emptyPage });

    await fetchFeed(5, undefined, "cat,dog,fun");

    expect(api().get).toHaveBeenCalledWith("/posts", {
      params: { limit: 5, tags: "cat,dog,fun" },
    });
  });

  it("passes cursor for pagination", async () => {
    const { fetchFeed } = await import("../api");
    api().get.mockResolvedValueOnce({ data: emptyPage });

    await fetchFeed(5, "cursor-abc", "nature");

    expect(api().get).toHaveBeenCalledWith("/posts", {
      params: { limit: 5, cursor: "cursor-abc", tags: "nature" },
    });
  });

  it("returns the list of posts and a nextCursor", async () => {
    const { fetchFeed } = await import("../api");
    const posts = [fakePost({ id: "1" }), fakePost({ id: "2" })];
    api().get.mockResolvedValueOnce({
      data: { data: posts, nextCursor: "next-abc" },
    });

    const result = await fetchFeed(5);

    expect(result.data).toEqual(posts);
    expect(result.nextCursor).toBe("next-abc");
  });

  it("returns null nextCursor on the last page", async () => {
    const { fetchFeed } = await import("../api");
    api().get.mockResolvedValueOnce({
      data: { data: [fakePost()], nextCursor: null },
    });

    const result = await fetchFeed(5);
    expect(result.nextCursor).toBeNull();
  });

  it("uses default limit of 10 when called with no arguments", async () => {
    const { fetchFeed } = await import("../api");
    api().get.mockResolvedValueOnce({ data: emptyPage });

    await fetchFeed();

    expect(api().get).toHaveBeenCalledWith("/posts", {
      params: { limit: 10 },
    });
  });
});

describe("getImageUrl", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("constructs a full image URL from a filename", async () => {
    const { getImageUrl } = await import("../api");

    expect(getImageUrl("sunset.jpg")).toBe(
      `${API_BASE}/posts/images/sunset.jpg`,
    );
  });
});

describe("getWSUrl", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("converts http base to ws protocol", async () => {
    const { getWSUrl } = await import("../api");
    const expected = API_BASE.replace(/^http/, "ws") + "/ws";
    expect(getWSUrl()).toBe(expected);
  });
});
