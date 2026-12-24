"use client";

import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import type { Car } from "@/data/cars";
import {
  carImageCandidates,
  isExternalCarImage,
  isMirroredCarImage,
  shouldUseUnoptimizedImage,
} from "@/lib/car-image";

type Props = {
  car: Pick<Car, "source" | "image" | "gallery">;
  alt: string;
  className?: string;
  sizes: string;
};

/**
 * Tries alternate gallery / search-size URLs when Pickles hotlink fails for one URL.
 */
export function CarListingImage({ car, alt, className, sizes }: Props) {
  const candidates = useMemo(() => carImageCandidates(car), [car.image, car.gallery]);
  const [index, setIndex] = useState(0);
  const src = candidates[Math.min(index, candidates.length - 1)];

  const onError = useCallback(() => {
    setIndex((current) =>
      current + 1 < candidates.length ? current + 1 : current,
    );
  }, [candidates.length]);

  const useNativeImg =
    isExternalCarImage(src) &&
    (src.includes("pickles.com.au") || isMirroredCarImage(src));

  if (useNativeImg && !isMirroredCarImage(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={src}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={onError}
        className={`absolute inset-0 h-full w-full object-cover ${className || ""}`}
      />
    );
  }

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      referrerPolicy="no-referrer"
      unoptimized={shouldUseUnoptimizedImage(car, src)}
      onError={onError}
      className={`object-cover ${className || ""}`}
    />
  );
}