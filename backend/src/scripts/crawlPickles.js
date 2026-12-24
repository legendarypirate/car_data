require("dotenv").config();

const { Op } = require("sequelize");
const { syncModels, Car } = require("../models");
const { syncBrandsFromCars } = require("../lib/syncBrandsFromCars");
const {
  crawlPickles,
  DEFAULT_BUY_METHOD,
  DEFAULT_MIN_YEAR,
  DEFAULT_MAX_ODOMETER,
  DEFAULT_PICKLES_MAKES,
} = require("../lib/picklesCrawler");

function parseArgs(argv) {
  const args = {
    limit: 0,
    pages: 0,
    minYear: DEFAULT_MIN_YEAR,
    maxOdometer: DEFAULT_MAX_ODOMETER,
    buyMethod: DEFAULT_BUY_METHOD,
    fetchDetails: true,
    pruneStale: true,
    makes: DEFAULT_PICKLES_MAKES,
  };

  for (const raw of argv) {
    if (/^\d+$/.test(raw)) {
      args.limit = Number(raw);
    } else if (raw.startsWith("--limit=")) {
      args.limit = Number(raw.slice(8)) || 0;
    } else if (raw.startsWith("--pages=")) {
      args.pages = Number(raw.slice(8)) || 0;
    } else if (raw.startsWith("--min-year=")) {
      args.minYear = Number(raw.slice(11)) || DEFAULT_MIN_YEAR;
    } else if (raw.startsWith("--max-km=")) {
      args.maxOdometer = Number(raw.slice(9)) || DEFAULT_MAX_ODOMETER;
    } else if (raw === "--no-details") {
      args.fetchDetails = false;
    } else if (raw === "--keep-stale") {
      args.pruneStale = false;
    } else if (raw === "--all-makes") {
      args.makes = [];
    }
  }

  return args;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  await syncModels();

  console.log(
    `Starting Pickles salvage crawl: buyMethod="${opts.buyMethod}", minYear=${opts.minYear}, maxOdometer=${opts.maxOdometer}, makes=${opts.makes.length || "ALL"}, fetchDetails=${opts.fetchDetails}, limit=${opts.limit || "ALL"}`,
  );

  const startedAt = Date.now();
  const { records, meta } = await crawlPickles({
    ...opts,
    onProgress: (msg) => console.log(`[pickles] ${msg}`),
  });

  let created = 0;
  let updated = 0;
  const seenExternalIds = [];

  for (const record of records) {
    seenExternalIds.push(record.externalId);
    const existing = await Car.findOne({
      where: {
        [Op.or]: [{ slug: record.slug }, { externalId: record.externalId }],
      },
    });
    if (existing) {
      await existing.update(record);
      updated += 1;
    } else {
      await Car.create(record);
      created += 1;
    }
  }

  let deleted = 0;
  if (opts.pruneStale && seenExternalIds.length > 0 && !opts.limit && !opts.pages) {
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

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `Pickles crawl done in ${seconds}s: fetched=${records.length}, created=${created}, updated=${updated}, deletedStale=${deleted}, detailsOk=${meta.detailsOk}, detailsFallback=${meta.detailsFailed}, brands=${brandSync.brands}`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
