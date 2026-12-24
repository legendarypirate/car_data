const { Router } = require("express");
const { mergePicklesRecords } = require("../lib/mergePicklesRecords");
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

module.exports = router;