const { Router } = require("express");
const { mergePicklesRecords } = require("../lib/mergePicklesRecords");
const { cloudinaryConfigured } = require("../lib/mirrorPicklesImage");
const {
  getPicklesImageBackfillStatus,
  mirrorOneBatch,
} = require("../lib/picklesImageBackfill");
const {
  getPicklesSyncStatus,
  startPicklesSyncJob,
  resetResult,
} = require("../lib/picklesSyncJob");

const router = Router();

/** Full crawl in-request (CLI / scripts). Default: merge, keep existing cars. */
router.post("/pickles", async (req, res, next) => {
  try {
    const result = await mergePicklesRecords({
      ...req.body,
      pruneStale: req.body?.pruneStale === true,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/** Background merge sync for admin UI (no prune). */
router.post("/pickles/sync", async (req, res, next) => {
  try {
    const payload = await startPicklesSyncJob({
      fetchDetails: req.body?.fetchDetails !== false,
      limit: req.body?.limit,
      pages: req.body?.pages,
      pruneStale: false,
    });
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

router.get("/pickles/status", (_req, res) => {
  res.json(getPicklesSyncStatus());
});

router.post("/pickles/status/ack", (_req, res) => {
  resetResult();
  res.json({ ok: true });
});

/** Copy list thumbnails to Cloudinary (batch). Repeat until remaining is 0. */
router.get("/pickles/mirror-images/status", (_req, res) => {
  res.json(getPicklesImageBackfillStatus());
});

router.post("/pickles/mirror-images", async (req, res, next) => {
  try {
    if (!cloudinaryConfigured()) {
      return res.status(400).json({
        message:
          "Cloudinary тохиргоо байхгүй (CLOUDINARY_CLOUD_NAME, API_KEY, API_SECRET)",
      });
    }
    const limit = Math.min(Math.max(Number(req.body?.limit) || 25, 1), 100);
    const result = await mirrorOneBatch(limit);
    const { getLastMirrorError } = require("../lib/mirrorPicklesImage");
    const lastError = getLastMirrorError();
    res.json({
      ok: true,
      ...result,
      hint:
        result.updated === 0 && result.processed > 0
          ? "Cloudinary could not fetch Pickles URLs. In Cloudinary Console: Settings → Security → allow remote fetch from www.pickles.com.au and images.pickles.com.au. Then restart API and run again (sync is not required)."
          : undefined,
      lastError: lastError || undefined,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;