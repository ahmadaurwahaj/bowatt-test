import { ImagePlus, X, Loader2 } from "lucide-react";
import { type UploadFormData } from "../schemas/uploads";
import ImageCropper from "../components/image-cropper";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { useFileUpload } from "../hooks/useFileUpload";
import { useCropQueue } from "../hooks/useCropQueue";
import { useTagManager } from "../hooks/useTagManager";
import { usePostUpload } from "../hooks/usePostUpload";
import { useUploadForm } from "../hooks/useUploadForm";
import { MAX_FILES } from "../constants/upload";

export default function Uploads() {
  const {
    croppedBlobs,
    previews,
    fileInputRef,
    handleFileSelect,
    removeFile,
    addCroppedImage,
  } = useFileUpload();

  const { currentCropSrc, startCropping, handleCropDone, handleCropCancel } =
    useCropQueue(addCroppedImage);

  const { tags, tagInput, setTagInput, handleTagKeyDown, removeTag } =
    useTagManager();

  const { uploading, submitPost } = usePostUpload();

  const { register, handleSubmit, errors } = useUploadForm();

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = handleFileSelect(e);
    if (files) {
      startCropping(files);
    }
  };

  const onSubmit = async (data: UploadFormData) => {
    await submitPost({
      title: data.title,
      images: croppedBlobs,
      tags,
    });
  };

  return (
    <div className="pb-16 md:pb-0">
      {currentCropSrc && (
        <ImageCropper
          imageSrc={currentCropSrc}
          onCropDone={handleCropDone}
          onCancel={handleCropCancel}
        />
      )}

      <h1 className="mb-6 text-2xl font-bold">Create New Post</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="images">Images</Label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-primary/40 p-8 transition-colors hover:border-primary/70"
          >
            <ImagePlus className="mb-2 h-10 w-10 text-primary/70" />
            <p className="text-sm text-muted-foreground">
              Click to select images
            </p>
            <p className="text-xs text-muted-foreground">
              JPG, PNG up to 10MB each (max {MAX_FILES})
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            onChange={onFileInputChange}
            className="hidden"
          />
        </div>

        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {previews.map((preview, index) => (
              <div key={index} className="group relative aspect-square">
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="h-full w-full rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="Give your post a title..."
            {...register("title")}
          />
          {errors.title && (
            <p className="text-sm text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Tags</Label>
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Type a tag and press Enter"
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  className="gap-1 bg-black/10 text-foreground dark:bg-white/10 border-0"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-white/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-primary text-white border-0 hover:opacity-90"
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            "Share Post"
          )}
        </Button>
      </form>
    </div>
  );
}
