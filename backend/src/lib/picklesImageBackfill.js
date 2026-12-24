const { Op } = require("sequelize");
const { Car } = require("../models");
const {
  applyPicklesImageMirroring,
  cloudinaryConfigured,
  getLastMirrorError,
} = require("./mirrorPicklesImage");
const { persistPicklesThumbnail } = require("./persistPicklesThumbnail");

let running = false;
let lastStatus = {
  enabled: false,
  lastRunAt: null,
  lastError: null,
  lastUpdated: 0,
  remaining: null,
};

function getPicklesImageBackfillStatus() {
  return { ...lastStatus };
}

async function mirrorOneBatch(batchSize = 5) {
  if (!cloudinaryConfigured()) {
    lastStatus.enabled = false;
    return { updated: 0, processed: 0, remaining: null };
  }

  lastStatus.enabled = true;
  const cars = await Car.findAll({
    where: {
      source: "pickles",
      image: { [Op.iLike]: "%pickles.com.au%" },
    },
    limit: batchSize,
    order: [["updatedAt", "ASC"]],
  });

  let updated = 0;
  for (const car of cars) {
    const draft = car.toJSON();
    const before = draft.image;
    try {
      await applyPicklesImageMirroring(draft);
      if (String(draft.image || "").includes("pickles.com.au")) {
        draft.image = await persistPicklesThumbnail(
          draft.image,
          draft.externalId,
          draft.sourceUrl,
        );
      }
      if (draft.image !== before) {
        await car.update({ image: draft.image, gallery: draft.gallery });
        updated += 1;
      }
    } catch (error) {
      lastStatus.lastError = error?.message || String(error);
    }
  }

  if (updated === 0 && cars.length > 0) {
    const mirrorErr = getLastMirrorError();
    if (mirrorErr) lastStatus.lastError = mirrorErr;
  }

  const remaining = await Car.count({
    where: {
      source: "pickles",
      image: { [Op.iLike]: "%pickles.com.au%" },
    },
  });

  lastStatus.lastRunAt = new Date().toISOString();
  lastStatus.lastUpdated = updated;
  lastStatus.remaining = remaining;
  if (updated > 0) lastStatus.lastError = null;

  return { updated, processed: cars.length, remaining };
}

async function runPicklesImageBackfillBatch() {
  if (running) return null;
  running = true;
  try {
    const batchSize = Math.min(
      Math.max(Number(process.env.AUTO_MIRROR_BATCH_SIZE) || 5, 1),
      25,
    );
    return await mirrorOneBatch(batchSize);
  } finally {
    running = false;
  }
}

function startPicklesImageBackfillLoop() {
  if (process.env.AUTO_MIRROR_PICKLES_IMAGES === "0") return;
  if (!cloudinaryConfigured()) {
    console.warn(
      "[picklesImageBackfill] Cloudinary not configured — thumbnails stay on Pickles CDN (hotlink may fail on site).",
    );
    return;
  }

  const intervalMs = Math.max(
    Number(process.env.AUTO_MIRROR_INTERVAL_MS) || 12_000,
    5000,
  );

  console.log(
    `[picklesImageBackfill] Auto-mirroring enabled (every ${intervalMs}ms)`,
  );

  const tick = () => {
    runPicklesImageBackfillBatch().catch((err) => {
      lastStatus.lastError = err?.message || String(err);
      console.warn("[picklesImageBackfill]", lastStatus.lastError);
    });
  };

  tick();
  setInterval(tick, intervalMs).unref?.();
}

module.exports = {
  mirrorOneBatch,
  runPicklesImageBackfillBatch,
  startPicklesImageBackfillLoop,
  getPicklesImageBackfillStatus,
};