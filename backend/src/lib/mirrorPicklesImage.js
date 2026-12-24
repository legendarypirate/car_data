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

let lastMirrorError = null;

function getLastMirrorError() {
  return lastMirrorError;
}

function pickBestPicklesSource(urls) {
  const list = (urls || []).map((u) => String(u || "").trim()).filter(Boolean);
  const uploadCdn = list.find((u) => u.includes("/image/upload/"));
  if (uploadCdn) return uploadCdn;
  const searchSize = list.find((u) => u.includes("/images/transform/w_search/"));
  if (searchSize) return searchSize;
  return list[0] || "";
}

/**
 * Upload an already-downloaded image Buffer to Cloudinary.
 * Useful when remote fetch is blocked by Cloudflare (403) and bytes are fetched via browser.
 */
function mirrorPicklesBuffer(buffer, { externalId, folder } = {}) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return Promise.resolve(null);
  }
  if (!cloudinaryConfigured()) {
    return Promise.resolve(null);
  }

  const targetFolder =
    folder || process.env.CLOUDINARY_PICKLES_FOLDER || "auscars/pickles";
  const publicId = externalId ? `lot-${externalId}` : undefined;

  return new Promise((resolve) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        ...(publicId
          ? { public_id: publicId, overwrite: true, invalidate: true }
          : {}),
        resource_type: "image",
        fetch_format: "auto",
        quality: "auto:good",
      },
      (error, result) => {
        if (error) {
          const msg =
            error?.error?.message ||
            error?.message ||
            "Cloudinary upload_stream failed";
          lastMirrorError = msg;
          console.warn("[mirrorPicklesBuffer]", externalId || "", msg);
          resolve(null);
          return;
        }
        lastMirrorError = null;
        resolve(result?.secure_url || null);
      },
    );
    stream.end(buffer);
  });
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
  const publicId = externalId ? `lot-${externalId}` : undefined;

  try {
    const result = await cloudinary.uploader.upload(src, {
      folder,
      ...(publicId ? { public_id: publicId, overwrite: true, invalidate: true } : {}),
      resource_type: "image",
      fetch_format: "auto",
      quality: "auto:good",
    });
    lastMirrorError = null;
    return result?.secure_url || src;
  } catch (error) {
    const msg =
      error?.error?.message ||
      error?.message ||
      (typeof error === "string" ? error : "Cloudinary upload failed");
    lastMirrorError = msg;
    console.warn("[mirrorPicklesImage]", src.slice(0, 80), msg);
    return src;
  }
}

async function applyPicklesImageMirroring(record) {
  if (!record || record.source !== "pickles") return record;

  const externalId = record.externalId || "";
  const sourceForMirror = pickBestPicklesSource([
    record.image,
    ...(Array.isArray(record.gallery) ? record.gallery : []),
  ]);

  if (sourceForMirror && !isAlreadyMirrored(sourceForMirror)) {
    const mirrored = await mirrorPicklesImageUrl(sourceForMirror, { externalId });
    if (isAlreadyMirrored(mirrored)) {
      record.image = mirrored;
      if (Array.isArray(record.gallery) && record.gallery.length > 0) {
        record.gallery = [mirrored, ...record.gallery.slice(1)];
      }
    }
  }

  return record;
}

module.exports = {
  mirrorPicklesImageUrl,
  mirrorPicklesBuffer,
  applyPicklesImageMirroring,
  cloudinaryConfigured,
  isAlreadyMirrored,
  getLastMirrorError,
  pickBestPicklesSource,
};