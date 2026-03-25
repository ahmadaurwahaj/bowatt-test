import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { formatPostDate } from "../format-post-date";

const NOW = new Date("2026-06-15T12:00:00Z");

function ago(seconds: number): string {
  return new Date(NOW.getTime() - seconds * 1000).toISOString();
}

describe("formatPostDate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "just now" for a post created 0 seconds ago', () => {
    expect(formatPostDate(ago(0))).toBe("just now");
  });

  it('returns "just now" at exactly 59 seconds ago', () => {
    expect(formatPostDate(ago(59))).toBe("just now");
  });

  it('returns "1m" at exactly 60 seconds ago', () => {
    expect(formatPostDate(ago(60))).toBe("1m");
  });

  it('returns "59m" at 59 minutes 59 seconds ago', () => {
    expect(formatPostDate(ago(3599))).toBe("59m");
  });

  it('returns "1h" at exactly 1 hour ago', () => {
    expect(formatPostDate(ago(3600))).toBe("1h");
  });

  it('returns "23h" at 23 hours 59 minutes ago', () => {
    expect(formatPostDate(ago(86399))).toBe("23h");
  });

  it('returns "1d" at exactly 1 day ago', () => {
    expect(formatPostDate(ago(86400))).toBe("1d");
  });

  it('returns "6d" at 6 days 23 hours ago', () => {
    expect(formatPostDate(ago(604799))).toBe("6d");
  });

  it('returns "1w" at exactly 7 days ago', () => {
    expect(formatPostDate(ago(604800))).toBe("1w");
  });

  it('returns "2w" for 14 days ago', () => {
    expect(formatPostDate(ago(14 * 86400))).toBe("2w");
  });
});
