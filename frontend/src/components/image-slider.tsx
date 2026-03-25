import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import type { PostImage } from "../types/post.types";

interface ImageSliderProps {
  images: PostImage[];
  title: string;
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function ImageSlider({ images, title }: ImageSliderProps) {
  if (images.length === 1) {
    return (
      <div className="mx-4 aspect-square overflow-hidden rounded-lg bg-muted">
        <img
          src={`${API_BASE}/posts/images/${images[0].image_filename}`}
          alt={title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="mx-4">
      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        className="aspect-square w-full overflow-hidden rounded-lg"
      >
        {images.map((image, index) => (
          <SwiperSlide key={image.id}>
            <div className="aspect-square w-full overflow-hidden bg-muted">
              <img
                src={`${API_BASE}/posts/images/${image.image_filename}`}
                alt={`${title} - ${index + 1}`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
