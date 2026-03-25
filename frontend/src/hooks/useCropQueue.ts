import { useState } from "react";

export function useCropQueue(onCropComplete: (blob: Blob) => void) {
  const [cropQueue, setCropQueue] = useState<string[]>([]);
  const [currentCropSrc, setCurrentCropSrc] = useState<string | null>(null);

  const startCropping = (files: File[]) => {
    const urls = files.map((f) => URL.createObjectURL(f));
    const [first, ...rest] = urls;
    setCurrentCropSrc(first);
    setCropQueue(rest);
  };

  const handleCropDone = (blob: Blob) => {
    onCropComplete(blob);

    if (currentCropSrc) {
      URL.revokeObjectURL(currentCropSrc);
    }

    if (cropQueue.length > 0) {
      const [next, ...rest] = cropQueue;
      setCurrentCropSrc(next);
      setCropQueue(rest);
    } else {
      setCurrentCropSrc(null);
      setCropQueue([]);
    }
  };

  const handleCropCancel = () => {
    if (currentCropSrc) {
      URL.revokeObjectURL(currentCropSrc);
    }
    cropQueue.forEach((url) => URL.revokeObjectURL(url));
    setCurrentCropSrc(null);
    setCropQueue([]);
  };

  const hasPendingCrops = currentCropSrc !== null;

  return {
    currentCropSrc,
    hasPendingCrops,
    startCropping,
    handleCropDone,
    handleCropCancel,
  };
}
