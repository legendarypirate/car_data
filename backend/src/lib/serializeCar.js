const PICKLES_ORIGIN = "https://www.pickles.com.au";

function toSearchTransformUrl(url) {
  const normalized = normalizeImageUrl(url);
  if (!normalized.includes("pickles.com.au")) return "";
  if (normalized.includes("/images/transform/w_search/")) return normalized;
  if (normalized.includes("/images/transform/w_detail/")) {
    return normalized.replace("/images/transform/w_detail/", "/images/transform/w_search/");
  }
  if (
    normalized.includes("/images/transform/") &&
    !normalized.includes("/w_search/") &&
    !normalized.includes("/w_detail/")
  ) {
    return normalized.replace("/images/transform/", "/images/transform/w_search/");
  }
  return normalized;
}

function isPicklesRelativePath(path) {
  return (
    path.startsWith("/images/") ||
    path.startsWith("/used/") ||
    path.startsWith("/image/upload/")
  );
}

function normalizeImageUrl(src) {
  const raw = String(src || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (raw.startsWith("/")) {
    if (isPicklesRelativePath(raw)) return `${PICKLES_ORIGIN}${raw}`;
    return raw;
  }
  return raw;
}

/** Ensure API clients always get a usable primary image + numeric price. */
function galleryItemUrl(item) {
  if (typeof item === "string") return normalizeImageUrl(item);
  if (item && typeof item === "object" && item.image) {
    return normalizeImageUrl(item.image);
  }
  return "";
}

function serializeCarForApi(car) {
  const json = typeof car.toJSON === "function" ? car.toJSON() : { ...car };
  const gallery = Array.isArray(json.gallery)
    ? json.gallery.map(galleryItemUrl).filter(Boolean)
    : [];

  let image = normalizeImageUrl(json.image);
  if (!image && gallery.length > 0) image = gallery[0];

  const searchAlt = toSearchTransformUrl(image || gallery[0] || "");
  if (searchAlt && searchAlt !== image) {
    gallery.unshift(searchAlt);
  }

  if (json.price != null) json.price = Number(json.price);

  return {
    ...json,
    image,
    gallery,
  };
}

function serializeCarsForApi(rows) {
  return rows.map(serializeCarForApi);
}

module.exports = { serializeCarForApi, serializeCarsForApi, normalizeImageUrl };