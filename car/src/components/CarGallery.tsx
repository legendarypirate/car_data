"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function CarGallery({
  images,
  alt,
  badge,
  badgeColor,
  unoptimized = false,
}: {
  images: string[];
  alt: string;
  badge?: string;
  badgeColor?: string;
  unoptimized?: boolean;
}) {
  const safeImages = images.filter(Boolean);
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const count = safeImages.length;
  const currentIndex = count > 0 ? Math.min(active, count - 1) : 0;

  const goPrev = () => {
    if (count <= 1) return;
    setActive((i) => (i - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setActive((i) => (i + 1) % count);
  };

  const scrollStrip = (direction: "prev" | "next") => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.75, 240);
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const thumb = thumbRefs.current[currentIndex];
    if (thumb && stripRef.current) {
      thumb.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") goPrev();
      else if (event.key === "ArrowRight") goNext();
      else if (event.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (count === 0) return null;

  const badgeBg =
    badgeColor === "green" || badge === "Шинэ"
      ? "bg-[#10b981]"
      : badgeColor === "amber" || badge === "Хит" || badge === "Дуудлага"
        ? "bg-[#d97706]"
        : badgeColor === "slate" || badge === "Агуулахад"
          ? "bg-[#475569]"
          : "bg-[#10b981]";

  return (
    <div className="flex flex-col gap-3">
      {/* Main Image Container */}
      <div className="group relative aspect-[16/9] max-h-[540px] w-full overflow-hidden rounded-2xl bg-[#0c121d] border border-[#e2e8f0] shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
        {badge && (
          <div className="absolute left-4 top-4 z-10">
            <span
              className={`inline-block rounded-md ${badgeBg} px-3 py-1 text-[12px] font-bold text-white shadow-sm`}
            >
              {badge}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Зураг томруулах"
          className="relative block h-full w-full cursor-zoom-in"
        >
          <Image
            src={safeImages[currentIndex]}
            alt={`${alt} (${currentIndex + 1}/${count})`}
            fill
            priority
            unoptimized={unoptimized}
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover transition-all duration-300 ease-out"
          />
        </button>

        {/* Main prev/next arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Өмнөх зураг"
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0f172a] shadow-md backdrop-blur-sm transition hover:bg-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Дараагийн зураг"
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0f172a] shadow-md backdrop-blur-sm transition hover:bg-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </>
        )}

        {/* Centered counter pill */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-3.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/95 px-4 py-1 text-[12px] font-semibold text-[#0f172a] shadow-md backdrop-blur-sm transition hover:bg-white"
        >
          {currentIndex + 1} / {count}
        </button>
      </div>

      {/* Horizontal Thumbnail Slider (Pickles style) */}
      {count > 1 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => scrollStrip("prev")}
            aria-label="Зүүн тийш гүйлгэх"
            className="hidden sm:flex absolute left-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 border border-[#e2e8f0] text-[#0f172a] shadow-md transition hover:bg-white"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div
            ref={stripRef}
            className="flex gap-3 overflow-x-auto scroll-smooth px-0.5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {safeImages.map((src, index) => {
              const isActive = index === currentIndex;
              return (
                <button
                  key={`${src}-${index}`}
                  ref={(node) => {
                    thumbRefs.current[index] = node;
                  }}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Зураг ${index + 1}`}
                  className={`relative aspect-[4/3] w-[140px] sm:w-[168px] md:w-[184px] shrink-0 overflow-hidden rounded-xl bg-[#f1f5f9] transition-all duration-200 ${
                    isActive
                      ? "ring-2 ring-[#0c121d] ring-offset-2 opacity-100 shadow-sm"
                      : "opacity-55 hover:opacity-90"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`${alt} thumbnail ${index + 1}`}
                    fill
                    unoptimized={unoptimized}
                    sizes="184px"
                    className="object-cover"
                  />
                  {!isActive && (
                    <span className="pointer-events-none absolute inset-0 bg-white/25 transition-opacity hover:opacity-0" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollStrip("next")}
            aria-label="Баруун тийш гүйлгэх"
            className="hidden sm:flex absolute right-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 border border-[#e2e8f0] text-[#0f172a] shadow-md transition hover:bg-white"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl aspect-[16/10]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={safeImages[currentIndex]}
              alt={`${alt} (${currentIndex + 1}/${count})`}
              fill
              unoptimized={unoptimized}
              sizes="100vw"
              className="object-contain"
            />
          </div>

          <div
            className="mt-4 flex items-center gap-4 text-sm text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={goPrev}
              className="rounded-lg border border-white/30 px-4 py-1.5 hover:bg-white/10"
            >
              ← Өмнөх
            </button>
            <span className="font-semibold">
              {currentIndex + 1} / {count}
            </span>
            <button
              type="button"
              onClick={goNext}
              className="rounded-lg border border-white/30 px-4 py-1.5 hover:bg-white/10"
            >
              Дараах →
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="rounded-lg border border-white/30 px-4 py-1.5 hover:bg-white/10"
            >
              Хаах
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
