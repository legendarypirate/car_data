const { Router } = require("express");
const { Op } = require("sequelize");
const { Car } = require("../models");
const { mergePicklesRecords } = require("../lib/mergePicklesRecords");
const {
  applyPicklesImageMirroring,
  cloudinaryConfigured,
} = require("../lib/mirrorPicklesImage");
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
router.post("/pickles/mirror-images", async (req, res, next) => {
  try {
    if (!cloudinaryConfigured()) {
      return res.status(400).json({
        message:
          "Cloudinary тохиргоо байхгүй (CLOUDINARY_CLOUD_NAME, API_KEY, API_SECRET)",
      });
    }
    const limit = Math.min(Math.max(Number(req.body?.limit) || 25, 1), 100);
    const cars = await Car.findAll({
      where: {
        source: "pickles",
        image: { [Op.iLike]: "%pickles.com.au%" },
      },
      limit,
      order: [["updatedAt", "ASC"]],
    });

    let updated = 0;
    for (const car of cars) {
      const draft = car.toJSON();
      const before = draft.image;
      await applyPicklesImageMirroring(draft);
      if (draft.image !== before) {
        await car.update({ image: draft.image, gallery: draft.gallery });
        updated += 1;
      }
    }

    const remaining = await Car.count({
      where: {
        source: "pickles",
        image: { [Op.iLike]: "%pickles.com.au%" },
      },
    });

    res.json({ ok: true, processed: cars.length, updated, remaining });
  } catch (error) {
    next(error);
  }
});

module.exports = router;