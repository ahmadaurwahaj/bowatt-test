import { describe, it, expect } from "vitest";
import { uploadSchema } from "../uploads";

describe("uploadSchema", () => {
  it("accepts a valid title", () => {
    const result = uploadSchema.safeParse({ title: "My awesome post" });
    expect(result.success).toBe(true);
  });

  it("accepts a single-character title (minimum)", () => {
    const result = uploadSchema.safeParse({ title: "A" });
    expect(result.success).toBe(true);
  });

  it("accepts a title at exactly 255 characters (maximum)", () => {
    const result = uploadSchema.safeParse({ title: "x".repeat(255) });
    expect(result.success).toBe(true);
  });

  it("rejects an empty string", () => {
    const result = uploadSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Title is required");
    }
  });

  it("rejects a title longer than 255 characters", () => {
    const result = uploadSchema.safeParse({ title: "x".repeat(256) });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Title must be 255 characters or less",
      );
    }
  });

  it("rejects when title field is missing entirely", () => {
    const result = uploadSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
