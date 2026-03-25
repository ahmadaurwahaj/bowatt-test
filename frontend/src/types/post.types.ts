export interface PostImage {
  id: number;
  image_filename: string;
}

export interface PostTag {
  id: number;
  name: string;
}

export interface Post {
  id: string;
  title: string;
  tags: PostTag[];
  images: PostImage[];
  created_at: string;
}

export interface UploadPostResponse {
  id: string;
  title: string;
  created_at: string;
  images: PostImage[];
  tags: PostTag[];
}
