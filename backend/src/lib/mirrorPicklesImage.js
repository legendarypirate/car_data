const { v2: cloudinary } = require("cloudinary");

function cloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

if (cloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function isAlreadyMirrored(url) {
  const raw = String(url || "");
  return raw.includes("res.cloudinary.com") || raw.startsWith("/uploads/");
}

function isPicklesUrl(url) {
  const raw = String(url || "");
  return raw.includes("pickles.com.au");
}

/**
 * Copy a Pickles image into Cloudinary (their edge fetches remote URL).
 * Returns original URL when mirroring is skipped or fails.
 */
async function mirrorPicklesImageUrl(url, { externalId } = {}) {
  const src = String(url || "").trim();
  if (!src || isAlreadyMirrored(src) || !isPicklesUrl(src)) return src;
  if (!cloudinaryConfigured()) return src;
  if (process.env.MIRROR_PICKLES_IMAGES === "0") return src;

  const folder = process.env.CLOUDINARY_PICKLES_FOLDER || "auscars/pickles";
  const publicId = externalId ? `${folder}/lot-${externalId}` : undefined;

  try {
    const result = await cloudinary.uploader.upload(src, {
      folder,
      public_id: publicId,
      overwrite: Boolean(publicId),
      invalidate: Boolean(publicId),
      fetch_format: "auto",
      quality: "auto:good",
    });
    return result?.secure_url || src;
  } catch (error) {
    console.warn("[mirrorPicklesImage]", src.slice(0, 80), error?.message || error);
    return src;
  }
}

async function applyPicklesImageMirroring(record) {
  if (!record || record.source !== "pickles") return record;

  const externalId = record.externalId || "";
  if (record.image) {
    record.image = await mirrorPicklesImageUrl(record.image, { externalId });
  }

  if (Array.isArray(record.gallery) && record.gallery.length > 0) {
    const first = record.gallery[0];
    if (first && isPicklesUrl(first) && !isAlreadyMirrored(first)) {
      const mirrored = await mirrorPicklesImageUrl(first, {
        externalId: externalId ? `${externalId}-g0` : undefined,
      });
      record.gallery = [mirrored, ...record.gallery.slice(1)];
      if (!isAlreadyMirrored(record.image)) {
        record.image = mirrored;
      }
    }
  }

  return record;
}

module.exports = {
  mirrorPicklesImageUrl,
  applyPicklesImageMirroring,
  cloudinaryConfigured,
  isAlreadyMirrored,
};