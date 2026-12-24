"use client";
/* eslint-disable @next/next/no-img-element -- Pickles URLs need native img onError fallback chain */

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Car } from "@/data/cars";
import {
  CAR_IMAGE_PLACEHOLDER,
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
  const isLocalPlaceholder = src === CAR_IMAGE_PLACEHOLDER;

  useEffect(() => {
    setIndex(0);
  }, [car.image, car.gallery]);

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
      <>
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-[#e8edf3] to-[#dce3ec]"
        />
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
      </>
    );
  }

  return (
    <>
      {isLocalPlaceholder ? (
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-[#1e293b] via-[#334155] to-[#0f172a] opacity-90"
        />
      ) : null}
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
    </>
  );
}