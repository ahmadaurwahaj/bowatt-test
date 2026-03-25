import axios from "axios";
import type { Post } from "../types/post.types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

export async function fetchFeed(
  limit: number = 10,
  cursor?: string,
  tags?: string,
): Promise<{ data: Post[]; nextCursor: string | null }> {
  const params: Record<string, string | number> = { limit };
  if (cursor) params.cursor = cursor;
  if (tags) params.tags = tags;

  const response = await api.get<{ data: Post[]; nextCursor: string | null }>("/posts", { params });
  return response.data;
}

export async function uploadPost(formData: FormData): Promise<Post> {
  const response = await api.post<Post>("/uploads", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export function getImageUrl(filename: string): string {
  return `${API_BASE}/posts/images/${filename}`;
}

export function getWSUrl(): string {
  const wsBase = API_BASE.replace(/^http/, "ws");
  return `${wsBase}/ws`;
}

