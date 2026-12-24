const { Op } = require("sequelize");
const { Car } = require("../models");
const { syncBrandsFromCars } = require("./syncBrandsFromCars");
const {
  applyPicklesImageMirroring,
  isAlreadyMirrored,
} = require("./mirrorPicklesImage");
const { persistPicklesThumbnail } = require("./persistPicklesThumbnail");
const {
  crawlPickles,
  DEFAULT_BUY_METHOD,
  DEFAULT_MIN_YEAR,
  DEFAULT_MAX_ODOMETER,
  DEFAULT_PICKLES_MAKES,
} = require("./picklesCrawler");

/**
 * Crawl Pickles and upsert into DB. Does not delete existing rows unless pruneStale is true.
 */
async function mergePicklesRecords(options = {}) {
  const limit = Math.max(Number(options.limit) || 0, 0);
  const pages = Math.max(Number(options.pages) || 0, 0);
  const minYear = Number(options.minYear) || DEFAULT_MIN_YEAR;
  const maxOdometer = Number(options.maxOdometer) || DEFAULT_MAX_ODOMETER;
  const buyMethod = options.buyMethod || DEFAULT_BUY_METHOD;
  const makes = Array.isArray(options.makes) ? options.makes : DEFAULT_PICKLES_MAKES;
  const fetchDetails = options.fetchDetails !== false;
  const pruneStale = options.pruneStale === true;

  const { records, meta } = await crawlPickles({
    limit,
    pages,
    minYear,
    maxOdometer,
    buyMethod,
    makes,
    fetchDetails,
  });

  let created = 0;
  let updated = 0;
  const seenExternalIds = [];

  for (const record of records) {
    await applyPicklesImageMirroring(record);
    if (record.image && String(record.image).includes("pickles.com.au")) {
      record.image = await persistPicklesThumbnail(
        record.image,
        record.externalId,
        record.sourceUrl,
      );
    }
    if (record.externalId) seenExternalIds.push(record.externalId);
    const existing = await Car.findOne({
      where: {
        [Op.or]: [{ slug: record.slug }, { externalId: record.externalId }],
      },
    });

    if (existing) {
      if (
        isAlreadyMirrored(existing.image) &&
        record.image &&
        String(record.image).includes("pickles.com.au") &&
        !isAlreadyMirrored(record.image)
      ) {
        record.image = existing.image;
      }
      await existing.update(record);
      updated += 1;
    } else {
      await Car.create(record);
      created += 1;
    }
  }

  let deleted = 0;
  if (pruneStale && seenExternalIds.length > 0 && !limit && !pages) {
    deleted = await Car.destroy({
      where: {
        source: "pickles",
        externalId: { [Op.notIn]: seenExternalIds },
      },
    });
  }

  const brandSync = await syncBrandsFromCars({
    source: "pickles",
    status: "auction",
  });

  return {
    ok: true,
    source: "pickles",
    mode: pruneStale ? "prune" : "merge",
    fetched: records.length,
    created,
    updated,
    deleted,
    meta,
    brandSync,
    finishedAt: new Date().toISOString(),
  };
}

module.exports = { mergePicklesRecords };