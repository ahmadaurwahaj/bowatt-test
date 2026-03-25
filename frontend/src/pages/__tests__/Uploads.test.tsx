import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Uploads from "../../pages/Uploads";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock("../../lib/api", () => ({
  uploadPost: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock("../../components/image-cropper", () => ({
  default: ({
    onCropDone,
    onCancel,
  }: {
    onCropDone: (blob: Blob) => void;
    onCancel: () => void;
  }) => (
    <div data-testid="image-cropper">
      <button
        data-testid="crop-done"
        onClick={() => onCropDone(new Blob(["img"], { type: "image/jpeg" }))}
      >
        Done
      </button>
      <button data-testid="crop-cancel" onClick={onCancel}>
        Cancel
      </button>
    </div>
  ),
}));

import { uploadPost } from "../../lib/api";
import { toast } from "sonner";
const mockUploadPost = vi.mocked(uploadPost);
const mockToast = vi.mocked(toast);

function renderUploads() {
  return render(
    <MemoryRouter>
      <Uploads />
    </MemoryRouter>,
  );
}

const mockPost = {
  id: "1",
  title: "Test",
  tags: [],
  images: [],
  created_at: "2024-01-01",
};

function createFile(name = "photo.jpg", type = "image/jpeg", sizeMB = 1) {
  const content = new Uint8Array(sizeMB * 1024 * 1024);
  return new File([content], name, { type });
}

function getFileInput() {
  const el = document.querySelector('input[type="file"]');
  if (!(el instanceof HTMLInputElement))
    throw new Error("File input not found");
  return el;
}

describe("Uploads - form rendering", () => {
  it("renders the title input, tag input, and submit button", () => {
    renderUploads();
    expect(screen.getByText("Create New Post")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Give your post a title..."),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Type a tag and press Enter"),
    ).toBeInTheDocument();
    expect(screen.getByText("Share Post")).toBeInTheDocument();
  });
});

describe("Uploads - title validation", () => {
  it("shows an error when submitting without a title", async () => {
    const user = userEvent.setup();
    renderUploads();

    await user.click(screen.getByText("Share Post"));

    await waitFor(() => {
      expect(screen.getByText("Title is required")).toBeInTheDocument();
    });
  });

  it("shows an error when the title exceeds 255 characters", async () => {
    const user = userEvent.setup();
    renderUploads();

    await user.type(
      screen.getByPlaceholderText("Give your post a title..."),
      "x".repeat(256),
    );
    await user.click(screen.getByText("Share Post"));

    await waitFor(() => {
      expect(
        screen.getByText("Title must be 255 characters or less"),
      ).toBeInTheDocument();
    });
  });
});

describe("Uploads - tag management", () => {
  it("adds a tag when the user presses Enter", async () => {
    const user = userEvent.setup();
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "cat{enter}");

    expect(screen.getByText("#cat")).toBeInTheDocument();
  });

  it("clears the tag input after adding a tag", async () => {
    const user = userEvent.setup();
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "cat{enter}");

    expect(tagInput).toHaveValue("");
  });

  it("does not add duplicate tags", async () => {
    const user = userEvent.setup();
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "cat{enter}");
    await user.type(tagInput, "cat{enter}");

    expect(screen.getAllByText("#cat")).toHaveLength(1);
  });

  it("normalizes tags to lowercase", async () => {
    const user = userEvent.setup();
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "CAT{enter}");

    expect(screen.getByText("#cat")).toBeInTheDocument();
  });

  it("removes a tag when its X button is clicked", async () => {
    const user = userEvent.setup();
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "cat{enter}");

    expect(screen.getByText("#cat")).toBeInTheDocument();

    const removeBtn = screen
      .getByText("#cat")
      .closest(".gap-1")
      ?.querySelector("button");
    expect(removeBtn).toBeTruthy();
    await user.click(removeBtn!);

    expect(screen.queryByText("#cat")).not.toBeInTheDocument();
  });

  it("ignores empty / whitespace-only tag input", async () => {
    const user = userEvent.setup();
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "   {enter}");

    expect(screen.queryByText(/#/)).not.toBeInTheDocument();
  });
});

describe("Uploads - image validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows an error when submitting without images", async () => {
    const user = userEvent.setup();
    mockUploadPost.mockResolvedValue(mockPost);
    renderUploads();

    await user.type(
      screen.getByPlaceholderText("Give your post a title..."),
      "My post",
    );
    await user.click(screen.getByText("Share Post"));

    await waitFor(() => {
      expect(mockToast.error).toHaveBeenCalledWith(
        "Please select at least one image",
      );
    });
  });

  it("shows an error for invalid file types", async () => {
    renderUploads();

    const fileInput = getFileInput();
    const invalidFile = new File(["data"], "doc.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(fileInput, { target: { files: [invalidFile] } });

    expect(mockToast.error).toHaveBeenCalledWith(
      "Only JPG and PNG files are allowed",
    );
  });

  it("shows an error for files that exceed 10 MB", async () => {
    const user = userEvent.setup();
    renderUploads();

    const fileInput = getFileInput();
    const largeFile = createFile("big.jpg", "image/jpeg", 11);
    await user.upload(fileInput, largeFile);

    expect(mockToast.error).toHaveBeenCalledWith(
      "Each file must be under 10MB",
    );
  });
});

describe("Uploads - submission flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uploads successfully and navigates to the feed", async () => {
    const user = userEvent.setup();
    mockUploadPost.mockResolvedValue(mockPost);
    renderUploads();

    const fileInput = getFileInput();
    const validFile = createFile("photo.jpg", "image/jpeg", 1);
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByTestId("image-cropper")).toBeInTheDocument();
    });
    await user.click(screen.getByTestId("crop-done"));

    await user.type(
      screen.getByPlaceholderText("Give your post a title..."),
      "My post",
    );
    await user.click(screen.getByText("Share Post"));

    await waitFor(() => {
      expect(mockUploadPost).toHaveBeenCalledOnce();
      expect(mockToast.success).toHaveBeenCalledWith(
        "Post uploaded successfully!",
      );
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });
  });

  it("shows an error toast when the upload fails", async () => {
    const user = userEvent.setup();
    mockUploadPost.mockRejectedValue(new Error("Server error"));
    renderUploads();

    const fileInput = getFileInput();
    const validFile = createFile("photo.jpg", "image/jpeg", 1);
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByTestId("image-cropper")).toBeInTheDocument();
    });
    await user.click(screen.getByTestId("crop-done"));

    await user.type(
      screen.getByPlaceholderText("Give your post a title..."),
      "My post",
    );
    await user.click(screen.getByText("Share Post"));

    await waitFor(() => {
      expect(mockToast.error).toHaveBeenCalledWith(
        "Upload failed. Please try again.",
      );
    });
  });

  it("sends tags as comma-separated in FormData", async () => {
    const user = userEvent.setup();
    mockUploadPost.mockResolvedValue(mockPost);
    renderUploads();

    const tagInput = screen.getByPlaceholderText("Type a tag and press Enter");
    await user.type(tagInput, "cat{enter}");
    await user.type(tagInput, "dog{enter}");

    const fileInput = getFileInput();
    const validFile = createFile("photo.jpg", "image/jpeg", 1);
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByTestId("image-cropper")).toBeInTheDocument();
    });
    await user.click(screen.getByTestId("crop-done"));

    await user.type(
      screen.getByPlaceholderText("Give your post a title..."),
      "My post",
    );
    await user.click(screen.getByText("Share Post"));

    await waitFor(() => {
      expect(mockUploadPost).toHaveBeenCalledOnce();
      const formData = mockUploadPost.mock.calls[0][0];
      expect(formData.get("tags")).toBe("cat,dog");
      expect(formData.get("title")).toBe("My post");
    });
  });
});
