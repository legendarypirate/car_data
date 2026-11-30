"use client";

import Image from "next/image";
import { useState } from "react";

export function CarGallery({
  images,
  alt,
  badge,
  badgeColor,
}: {
  images: string[];
  alt: string;
  badge?: string;
  badgeColor?: string;
}) {
  const [active, setActive] = useState(0);
  const count = images.length;

  const badgeTone =
    badgeColor === "amber" || badge === "Хит"
      ? "border-[#d97706]/40 text-[#f5b453]"
      : badgeColor === "slate" || badge === "Агуулахад"
        ? "border-border-strong text-text-2"
        : "border-accent/40 text-accent";

  function go(next: number) {
    setActive(((next % count) + count) % count);
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-photo"
        role="group"
        aria-roledescription="carousel"
        aria-label={`${alt} — зураг`}
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={(event) => {
          if (count < 2) return;
          if (event.key === "ArrowLeft") go(active - 1);
          if (event.key === "ArrowRight") go(active + 1);
        }}
      >
        {images.map((src, index) => (
          <Image
            key={`${src}-${index}`}
            src={src}
            alt={index === active ? `${alt} — зураг ${index + 1}/${count}` : ""}
            aria-hidden={index !== active}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className={`object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {badge && (
          <span className={`absolute left-4 top-4 z-10 rounded-full border bg-bg/60 px-3 py-1 text-[12px] font-semibold backdrop-blur-sm ${badgeTone}`}>
            {badge}
          </span>
        )}

        {count > 1 && (
          <>
            <span className="absolute bottom-4 right-4 z-10 rounded-full bg-bg/60 px-3 py-1 text-[12px] font-semibold tabular-nums text-text backdrop-blur-sm">
              {active + 1} / {count}
            </span>
            <div className="pointer-events-none absolute inset-y-0 left-3 right-3 z-10 hidden items-center justify-between md:flex">
              {[
                { label: "Өмнөх зураг", step: -1, path: "m15 18-6-6 6-6" },
                { label: "Дараагийн зураг", step: 1, path: "m9 18 6-6-6-6" },
              ].map((control) => (
                <button
                  key={control.label}
                  type="button"
                  onClick={() => go(active + control.step)}
                  aria-label={control.label}
                  className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-bg/50 text-text backdrop-blur-md transition-[border-color,transform] hover:border-text active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={control.path} />
                  </svg>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className="flex w-max gap-2">
            {images.map((src, index) => (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`${index + 1}-р зураг`}
                aria-current={index === active ? "true" : undefined}
                className={`relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-photo transition-[border-color,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:w-28 ${
                  index === active ? "border-text" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="112px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
