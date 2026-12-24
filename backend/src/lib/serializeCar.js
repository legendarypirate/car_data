const PICKLES_ORIGIN = "https://www.pickles.com.au";

function normalizeImageUrl(src) {
  const raw = String(src || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  if (raw.startsWith("/")) return `${PICKLES_ORIGIN}${raw}`;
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