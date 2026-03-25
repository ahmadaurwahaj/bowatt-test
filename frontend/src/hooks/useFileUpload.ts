import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { MAX_FILES, MAX_FILE_SIZE, ACCEPTED_TYPES } from "../constants/upload";

export function useFileUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [croppedBlobs, setCroppedBlobs] = useState<Blob[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const validateFiles = (files: File[]): boolean => {
    const totalFiles = croppedBlobs.length + files.length;
    if (totalFiles > MAX_FILES) {
      toast.error(`Maximum ${MAX_FILES} images allowed`);
      return false;
    }

    const invalid = files.find(
      (f) => !ACCEPTED_TYPES.includes(f.type) || f.size > MAX_FILE_SIZE
    );

    if (invalid) {
      if (!ACCEPTED_TYPES.includes(invalid.type)) {
        toast.error("Only JPG and PNG files are allowed");
      } else {
        toast.error("Each file must be under 10MB");
      }
      return false;
    }

    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>): File[] | null => {
    const files = Array.from(e.target.files || []);

    if (!validateFiles(files)) {
      return null;
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    return files;
  };

  const addCroppedImage = (blob: Blob) => {
    const previewUrl = URL.createObjectURL(blob);
    setCroppedBlobs((prev) => [...prev, blob]);
    setPreviews((prev) => [...prev, previewUrl]);
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setCroppedBlobs((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    previews.forEach((url) => URL.revokeObjectURL(url));
    setCroppedBlobs([]);
    setPreviews([]);
  };

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return {
    croppedBlobs,
    previews,
    fileInputRef,
    handleFileSelect,
    removeFile,
    addCroppedImage,
    clearAll,
  };
}
