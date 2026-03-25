import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TagFilter from "../tag-filter";

function renderTagFilter(
  overrides: Partial<Parameters<typeof TagFilter>[0]> = {},
) {
  const props = {
    handleSearch: vi.fn((e: React.FormEvent) => e.preventDefault()),
    searchInput: "",
    setSearchInput: vi.fn(),
    activeTags: [] as string[],
    clearFilter: vi.fn(),
    clearTag: vi.fn(),
    ...overrides,
  };
  const result = render(<TagFilter {...props} />);
  return { ...result, props };
}

describe("TagFilter - search input", () => {
  it("renders the search input with the correct placeholder", () => {
    renderTagFilter();
    expect(screen.getByPlaceholderText("Search by tag...")).toBeInTheDocument();
  });

  it("calls setSearchInput when the user types", async () => {
    const user = userEvent.setup();
    const { props } = renderTagFilter();

    await user.type(screen.getByPlaceholderText("Search by tag..."), "a");

    expect(props.setSearchInput).toHaveBeenCalled();
  });

  it("calls handleSearch when the form is submitted", async () => {
    const user = userEvent.setup();
    const { props } = renderTagFilter({ searchInput: "cat" });

    await user.type(screen.getByPlaceholderText("Search by tag..."), "{enter}");

    expect(props.handleSearch).toHaveBeenCalled();
  });
});

describe("TagFilter - active tags", () => {
  it("shows nothing when there are no active tags", () => {
    renderTagFilter({ activeTags: [] });
    expect(screen.queryByText("Filtered by:")).not.toBeInTheDocument();
  });

  it("renders badges for each active tag", () => {
    renderTagFilter({ activeTags: ["cat", "dog"] });

    expect(screen.getByText("#cat")).toBeInTheDocument();
    expect(screen.getByText("#dog")).toBeInTheDocument();
  });

  it("shows the 'Filtered by:' label when tags are active", () => {
    renderTagFilter({ activeTags: ["cat"] });
    expect(screen.getByText("Filtered by:")).toBeInTheDocument();
  });

  it("calls clearTag when the X button on a tag is clicked", async () => {
    const user = userEvent.setup();
    const { props } = renderTagFilter({ activeTags: ["cat", "dog"] });

    const removeButtons = screen
      .getAllByRole("button")
      .filter(
        (btn) => btn.querySelector("svg") !== null && btn.closest(".gap-1"),
      );

    await user.click(removeButtons[0]);

    expect(props.clearTag).toHaveBeenCalledWith("cat");
  });
});

describe("TagFilter - clear all", () => {
  it("hides 'Clear all' when only one tag is active", () => {
    renderTagFilter({ activeTags: ["cat"] });
    expect(screen.queryByText("Clear all")).not.toBeInTheDocument();
  });

  it("shows 'Clear all' when more than one tag is active", () => {
    renderTagFilter({ activeTags: ["cat", "dog"] });
    expect(screen.getByText("Clear all")).toBeInTheDocument();
  });

  it("calls clearFilter when 'Clear all' is clicked", async () => {
    const user = userEvent.setup();
    const { props } = renderTagFilter({ activeTags: ["cat", "dog"] });

    await user.click(screen.getByText("Clear all"));

    expect(props.clearFilter).toHaveBeenCalledOnce();
  });
});
