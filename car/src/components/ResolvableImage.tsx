"use client";
/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CAR_IMAGE_PLACEHOLDER,
  imageUrlCandidates,
  isExternalCarImage,
  isMirroredCarImage,
} from "@/lib/car-image";

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  fill?: boolean;
  priority?: boolean;
  unoptimized?: boolean;
  objectFit?: "cover" | "contain";
};

export function ResolvableImage({
  src,
  alt,
  className,
  sizes,
  fill = true,
  priority = false,
  unoptimized = false,
  objectFit = "cover",
}: Props) {
  const candidates = useMemo(() => imageUrlCandidates(src), [src]);
  const [index, setIndex] = useState(0);
  const current = candidates[Math.min(index, candidates.length - 1)];
  const isLocal = current === CAR_IMAGE_PLACEHOLDER || current.startsWith("/");

  useEffect(() => {
    setIndex(0);
  }, [src]);

  const onError = useCallback(() => {
    setIndex((i) => (i + 1 < candidates.length ? i + 1 : i));
  }, [candidates.length]);

  const fitClass = objectFit === "contain" ? "object-contain" : "object-cover";
  const useNative =
    isExternalCarImage(current) &&
    current.includes("pickles.com.au") &&
    !isMirroredCarImage(current);

  if (useNative) {
    return (
      <>
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-[#1e293b] via-[#334155] to-[#0f172a]"
        />
        <img
          key={current}
          src={current}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={onError}
          className={`absolute inset-0 h-full w-full ${fitClass} ${className || ""}`}
        />
      </>
    );
  }

  return (
    <>
      {isLocal ? (
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-[#1e293b] via-[#334155] to-[#0f172a]"
        />
      ) : null}
      <Image
        key={current}
        src={current}
        alt={alt}
        fill={fill}
        sizes={sizes}
        priority={priority}
        referrerPolicy="no-referrer"
        unoptimized={unoptimized || isMirroredCarImage(current)}
        onError={onError}
        className={`${fitClass} ${className || ""}`}
      />
    </>
  );
}