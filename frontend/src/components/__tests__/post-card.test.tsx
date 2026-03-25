import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PostCard from "../post-card";
import type { Post } from "../../types/post.types";

vi.mock("../image-slider", () => ({
  default: () => <div data-testid="image-slider" />,
}));

vi.mock("../../lib/format-post-date", () => ({
  formatPostDate: () => "5m",
}));

function makePost(overrides: Partial<Post> = {}): Post {
  return {
    id: "1",
    title: "Hello world",
    tags: [{ id: 1, name: "cat" }],
    images: [{ id: 1, image_filename: "img.jpg" }],
    created_at: "2026-06-15T12:00:00Z",
    ...overrides,
  };
}

describe("PostCard - rendering", () => {
  it("displays the post title", () => {
    render(<PostCard post={makePost()} />);
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("displays the formatted time", () => {
    render(<PostCard post={makePost()} />);
    expect(screen.getByText("5m")).toBeInTheDocument();
  });

  it("renders the image slider", () => {
    render(<PostCard post={makePost()} />);
    expect(screen.getByTestId("image-slider")).toBeInTheDocument();
  });

  it("renders tag badges", () => {
    render(
      <PostCard
        post={makePost({
          tags: [
            { id: 1, name: "cat" },
            { id: 2, name: "dog" },
          ],
        })}
      />,
    );
    expect(screen.getByText("#cat")).toBeInTheDocument();
    expect(screen.getByText("#dog")).toBeInTheDocument();
  });

  it("renders no tag section when tags array is empty", () => {
    render(<PostCard post={makePost({ tags: [] })} />);
    expect(screen.queryByText(/#/)).not.toBeInTheDocument();
  });
});

describe("PostCard - tag interaction", () => {
  it("calls onTagClick with the tag name when a tag badge is clicked", async () => {
    const user = userEvent.setup();
    const onTagClick = vi.fn();

    render(<PostCard post={makePost()} onTagClick={onTagClick} />);
    await user.click(screen.getByText("#cat"));

    expect(onTagClick).toHaveBeenCalledWith("cat");
  });
});

describe("PostCard - title truncation", () => {
  it('does not show a "more" button when the title fits', () => {
    render(<PostCard post={makePost({ title: "Short" })} />);
    expect(screen.queryByText("more")).not.toBeInTheDocument();
  });

  it('shows a "more" button when the title overflows and toggles to "less"', async () => {
    const user = userEvent.setup();
    const longTitle = "A".repeat(500);

    const scrollWidthSpy = vi
      .spyOn(HTMLParagraphElement.prototype, "scrollWidth", "get")
      .mockReturnValue(999);
    const offsetWidthSpy = vi
      .spyOn(HTMLParagraphElement.prototype, "offsetWidth", "get")
      .mockReturnValue(100);

    render(<PostCard post={makePost({ title: longTitle })} />);

    expect(screen.getByText("more")).toBeInTheDocument();

    await user.click(screen.getByText("more"));
    expect(screen.getByText("less")).toBeInTheDocument();

    await user.click(screen.getByText("less"));
    expect(screen.getByText("more")).toBeInTheDocument();

    scrollWidthSpy.mockRestore();
    offsetWidthSpy.mockRestore();
  });
});
