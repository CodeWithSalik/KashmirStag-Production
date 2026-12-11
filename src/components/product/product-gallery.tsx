"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  title: string;
  selectedImage?: string | null;
  onSelectImage?: (imageUrl: string) => void;
}

export function ProductGallery({
  images,
  title,
  selectedImage,
  onSelectImage,
}: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorMap, setErrorMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedImage || !images?.length) return;
    const idx = images.indexOf(selectedImage);
    if (idx !== -1 && idx !== currentIndex) {
      setCurrentIndex(idx);
    }
  }, [selectedImage, images, currentIndex]);

  const activeSrc =
    selectedImage && !images?.includes(selectedImage)
      ? selectedImage
      : images?.[currentIndex] || images?.[0] || "/images/placeholder.svg";

  const getImageSrc = (src: string) => {
    if (!src || errorMap[src]) return "/images/placeholder.svg";
    return src;
  };

  if (!images?.length && !selectedImage) {
    return (
      <div className="relative aspect-square w-full rounded-2xl bg-surface-secondary border border-border flex flex-col items-center justify-center text-text-tertiary">
        <ImageOff className="w-10 h-10 mb-2 opacity-40 text-text-tertiary" strokeWidth={1.5} />
        <span className="text-xs font-medium">No Image Available</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row-reverse gap-4">
      {/* Main Image */}
      <div className="relative aspect-square w-full flex-1 overflow-hidden rounded-2xl bg-surface-secondary border border-border group shadow-xs">
        <Image
          key={activeSrc}
          src={getImageSrc(activeSrc)}
          alt={`${title} - Image ${currentIndex + 1}`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          onError={() => setErrorMap((prev) => ({ ...prev, [activeSrc]: true }))}
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:w-24 pb-2 md:pb-0 scrollbar-hide">
          {images.map((image, index) => {
            const isActive = activeSrc === image;
            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => {
                  setCurrentIndex(index);
                  onSelectImage?.(image);
                }}
                className={cn(
                  "relative aspect-square w-20 md:w-full shrink-0 overflow-hidden rounded-md border-2 transition-colors",
                  isActive ? "border-brand-700 ring-1 ring-brand-700/30" : "border-transparent hover:border-border"
                )}
                aria-label={`View image ${index + 1}`}
              >
                <Image
                  src={getImageSrc(image)}
                  alt={`Thumbnail ${index + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                  onError={() => setErrorMap((prev) => ({ ...prev, [image]: true }))}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
