import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { uploadPost } from "../lib/api";

interface SubmitPostParams {
  title: string;
  images: Blob[];
  tags: string[];
}

export function usePostUpload() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);

  const submitPost = async ({ title, images, tags }: SubmitPostParams) => {
    if (images.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("title", title);

      if (tags.length > 0) {
        formData.append("tags", tags.join(","));
      }

      images.forEach((blob) => {
        formData.append("images", blob, "image.jpg");
      });

      await uploadPost(formData);
      toast.success("Post uploaded successfully!");
      navigate("/");
    } catch (err) {
      console.error("upload failed", err);
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    submitPost,
  };
}
