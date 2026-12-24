const fs = require("fs");
const path = require("path");

const USER_AGENT =
  process.env.PICKLES_USER_AGENT ||
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const PICKLES_REFERER = "https://www.pickles.com.au/used/search/lob/salvage/items";

const uploadRoot = path.join(__dirname, "../../../car/public/uploads");
const picklesDir = path.join(uploadRoot, "pickles");

function publicUploadsBase() {
  const base = (
    process.env.PUBLIC_UPLOAD_BASE_URL ||
    process.env.API_PUBLIC_URL ||
    "http://localhost:4001"
  ).replace(/\/$/, "");
  return base;
}

function isPicklesCdnUrl(url) {
  return String(url || "").includes("pickles.com.au");
}

function isAlreadyHosted(url) {
  const raw = String(url || "");
  return (
    raw.includes("res.cloudinary.com") ||
    raw.includes("/uploads/") ||
    raw.includes("api.auscars.mn")
  );
}

function hostedUrlForLot(externalId) {
  return `${publicUploadsBase()}/uploads/pickles/lot-${externalId}.jpg`;
}

function localFileForLot(externalId) {
  return path.join(picklesDir, `lot-${externalId}.jpg`);
}

/**
 * If Pickles allows our server to download the bytes, store under /uploads/pickles/.
 */
async function persistPicklesThumbnail(imageUrl, externalId, referer) {
  const src = String(imageUrl || "").trim();
  const lot = String(externalId || "").trim();
  if (!src || !lot || !isPicklesCdnUrl(src) || isAlreadyHosted(src)) {
    return imageUrl;
  }

  const localPath = localFileForLot(lot);
  if (fs.existsSync(localPath) && fs.statSync(localPath).size > 500) {
    return hostedUrlForLot(lot);
  }

  if (process.env.PERSIST_PICKLES_IMAGES === "0") return imageUrl;

  try {
    const response = await fetch(src, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: referer || PICKLES_REFERER,
      },
      redirect: "follow",
    });
    if (!response.ok) return imageUrl;

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length < 500) return imageUrl;

    fs.mkdirSync(picklesDir, { recursive: true });
    fs.writeFileSync(localPath, buffer);
    return hostedUrlForLot(lot);
  } catch (error) {
    console.warn("[persistPicklesThumbnail]", lot, error?.message || error);
    return imageUrl;
  }
}

module.exports = {
  persistPicklesThumbnail,
  hostedUrlForLot,
  isAlreadyHosted,
  picklesDir,
};