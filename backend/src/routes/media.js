const { Router } = require("express");
const { URL } = require("url");

const router = Router();

const USER_AGENT =
  process.env.PICKLES_USER_AGENT ||
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const PICKLES_REFERER = "https://www.pickles.com.au/used/search/lob/salvage/items";

const ALLOWED_HOSTS = new Set([
  "www.pickles.com.au",
  "images.pickles.com.au",
  "pickles.com.au",
]);

function isAllowedRemoteUrl(raw) {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return false;
    return (
      ALLOWED_HOSTS.has(parsed.hostname) ||
      parsed.hostname.endsWith(".pickles.com.au")
    );
  } catch {
    return false;
  }
}

router.get("/remote", async (req, res, next) => {
  try {
    const target = String(req.query.url || "").trim();
    if (!target || !isAllowedRemoteUrl(target)) {
      return res.status(400).json({ message: "Invalid image URL" });
    }

    const upstream = await fetch(target, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: PICKLES_REFERER,
      },
      redirect: "follow",
    });

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        message: `Upstream image error (${upstream.status})`,
      });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await upstream.arrayBuffer());

    res.set("Content-Type", contentType);
    res.set("Cache-Control", "public, max-age=604800, immutable");
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

module.exports = { router };