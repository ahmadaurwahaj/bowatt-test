import { z } from "zod";

export const uploadSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(255, "Title must be 255 characters or less"),
});

export type UploadFormData = z.infer<typeof uploadSchema>;
