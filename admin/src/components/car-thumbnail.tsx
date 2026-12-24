"use client";

import { useState } from "react";
import { imageSrc } from "@/lib/api";

const PICKLES_PLACEHOLDER =
  "https://www.pickles.com.au/used/static/images/default-pickles.webp";

export function imageOriginLabel(url?: string | null) {
  if (!url) return "Зураггүй";
  if (url.startsWith("http")) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      if (host.includes("pickles.com.au")) return "Pickles CDN";
      return host;
    } catch {
      return "Гадаад холбоос";
    }
  }
  return "Сайтын upload";
}

export function isPicklesImage(url?: string | null) {
  if (!url) return false;
  return url.includes("pickles.com.au");
}

export function CarThumbnail({
  src,
  alt,
  className = "h-11 w-[4.5rem]",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = imageSrc(src);
  const show = resolved && !failed;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg bg-[#e2e8f0] ring-1 ring-[#cbd5e1] ${className}`}
    >
      {show ? (
        <img
          src={resolved}
          alt={alt}
          className="size-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <img
          src={PICKLES_PLACEHOLDER}
          alt=""
          className="size-full object-cover opacity-80"
          loading="lazy"
        />
      )}
      {isPicklesImage(src) && (
        <span className="pointer-events-none absolute bottom-0 left-0 right-0 bg-[#0b1220]/75 py-0.5 text-center text-[8px] font-bold tracking-wide text-amber-400 uppercase">
          P
        </span>
      )}
    </div>
  );
}