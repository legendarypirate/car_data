import type { Car } from "@/data/cars";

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
  if (fromImage && !isPicklesBlockedPlaceholder(fromImage)) return fromImage;
  const firstGallery = Array.isArray(car.gallery)
    ? normalizeCarImageUrl(car.gallery.find(Boolean))
    : "";
  if (firstGallery && !isPicklesBlockedPlaceholder(firstGallery)) return firstGallery;
  return "/hero-bg.jpg";
}

function isPicklesBlockedPlaceholder(url: string) {
  return url.includes("default-pickles.webp");
}

export function isExternalCarImage(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}

export function isMirroredCarImage(src: string) {
  return src.includes("res.cloudinary.com") || src.startsWith("/uploads/");
}

export function shouldUseUnoptimizedImage(
  car: Pick<Car, "source" | "image" | "gallery">,
  displaySrc?: string,
) {
  const src = displaySrc || carDisplayImage(car);
  if (isMirroredCarImage(src)) return false;
  if (car.source === "pickles") return true;
  if (src.includes("pickles.com.au")) return true;
  if (isExternalCarImage(src)) return true;
  return false;
}

/** Prefer direct URLs — Pickles blocks server-side proxies (403). */
export function carListingImageUrl(car: Pick<Car, "image" | "gallery">): string {
  return carDisplayImage(car);
}