import type { Car } from "@/data/cars";

const PICKLES_ORIGIN = "https://www.pickles.com.au";
const PLACEHOLDER = "/hero-bg.jpg";

function isPicklesRelativePath(path: string) {
  return (
    path.startsWith("/images/") ||
    path.startsWith("/used/") ||
    path.startsWith("/image/upload/")
  );
}

export function normalizeCarImageUrl(src?: string | null): string {
  const raw = String(src || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (raw.startsWith("/")) {
    if (isPicklesRelativePath(raw)) return `${PICKLES_ORIGIN}${raw}`;
    return raw;
  }
  return raw;
}

function isPicklesBlockedPlaceholder(url: string) {
  return url.includes("default-pickles.webp");
}

/** Smaller Pickles transform tier — sometimes loads when detail URLs fail. */
export function picklesSearchSizeUrl(url: string): string {
  const normalized = normalizeCarImageUrl(url);
  if (!normalized.includes("pickles.com.au")) return normalized;
  if (normalized.includes("/images/transform/w_search/")) return normalized;
  if (normalized.includes("/images/transform/w_detail/")) {
    return normalized.replace("/images/transform/w_detail/", "/images/transform/w_search/");
  }
  if (
    normalized.includes("/images/transform/") &&
    !normalized.includes("/w_search/") &&
    !normalized.includes("/w_detail/")
  ) {
    return normalized.replace(
      "/images/transform/",
      "/images/transform/w_search/",
    );
  }
  return normalized;
}

/** Ordered URLs to try when Pickles intermittently blocks a thumbnail. */
export function carImageCandidates(car: Pick<Car, "image" | "gallery">): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  const add = (raw?: string | null) => {
    const url = normalizeCarImageUrl(raw);
    if (!url || isPicklesBlockedPlaceholder(url) || seen.has(url)) return;
    seen.add(url);
    out.push(url);
  };

  if (car.image && isHostedCarImage(car.image)) {
    add(car.image);
    return out;
  }

  add(car.image);
  if (car.image) add(picklesSearchSizeUrl(car.image));

  if (Array.isArray(car.gallery)) {
    for (const entry of car.gallery) {
      add(entry);
      add(picklesSearchSizeUrl(String(entry || "")));
      if (out.length >= 10) break;
    }
  }

  return out.length > 0 ? [...out, PLACEHOLDER] : [PLACEHOLDER];
}

export function carDisplayImage(car: Pick<Car, "image" | "gallery">): string {
  return carImageCandidates(car)[0] || PLACEHOLDER;
}

export function isExternalCarImage(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}

/** Images we control (Cloudinary or API /uploads) — safe for next/image. */
export function isHostedCarImage(src: string) {
  return (
    src.includes("res.cloudinary.com") ||
    src.startsWith("/uploads/") ||
    src.includes("/uploads/pickles/") ||
    src.includes("api.auscars.mn/uploads")
  );
}

export function isMirroredCarImage(src: string) {
  return isHostedCarImage(src);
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

export function carListingImageUrl(car: Pick<Car, "image" | "gallery">): string {
  return carDisplayImage(car);
}

export const CAR_IMAGE_PLACEHOLDER = PLACEHOLDER;

/** Fallback chain for one URL (detail gallery slides). */
export function imageUrlCandidates(url?: string | null): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (raw?: string | null) => {
    const normalized = normalizeCarImageUrl(raw);
    if (!normalized || isPicklesBlockedPlaceholder(normalized) || seen.has(normalized)) {
      return;
    }
    seen.add(normalized);
    out.push(normalized);
  };
  if (url && isHostedCarImage(String(url))) {
    add(url);
    return out;
  }
  add(url);
  if (url) add(picklesSearchSizeUrl(String(url)));
  return out.length > 0 ? [...out, PLACEHOLDER] : [PLACEHOLDER];
}