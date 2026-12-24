import type { Car } from "@/data/cars";
import { apiPath } from "@/lib/api-url";

const PICKLES_ORIGIN = "https://www.pickles.com.au";

export function normalizeCarImageUrl(src?: string | null): string {
  const raw = String(src || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (raw.startsWith("/")) return `${PICKLES_ORIGIN}${raw}`;
  return raw;
}

/** Best thumbnail for cards/lists (image field, then gallery, then placeholder). */
export function carDisplayImage(car: Pick<Car, "image" | "gallery">): string {
  const fromImage = normalizeCarImageUrl(car.image);
  if (fromImage) return fromImage;
  const firstGallery = Array.isArray(car.gallery)
    ? normalizeCarImageUrl(car.gallery.find(Boolean))
    : "";
  if (firstGallery) return firstGallery;
  return "/hero-bg.jpg";
}

export function isExternalCarImage(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}

export function shouldUseUnoptimizedImage(
  car: Pick<Car, "source" | "image" | "gallery">,
  displaySrc?: string,
) {
  const src = displaySrc || carDisplayImage(car);
  if (src.includes("/api/media/remote")) return false;
  if (car.source === "pickles") return true;
  if (src.includes("pickles.com.au")) return true;
  if (isExternalCarImage(src)) return true;
  return false;
}

/** Same-origin proxy so Pickles hotlink blocks do not blank page-2+ thumbnails. */
export function carProxiedImageUrl(car: Pick<Car, "image" | "gallery">): string {
  const display = carDisplayImage(car);
  if (!isExternalCarImage(display)) return display;
  return apiPath(`/api/media/remote?url=${encodeURIComponent(display)}`);
}