const { Op } = require("sequelize");
const { Brand } = require("../models/Brand");
const { Car } = require("../models/Car");

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function syncBrandsFromCars({ source, status } = {}) {
  const where = {};
  if (source) where.source = source;
  if (status) where.status = status;

  const cars = await Car.findAll({
    where,
    attributes: ["brand", "image"],
    order: [
      ["updatedAt", "DESC"],
      ["id", "DESC"],
    ],
  });

  const byName = new Map();
  for (const car of cars) {
    const name = String(car.brand || "").trim();
    if (!name || name === "Pickles") continue;
    if (!byName.has(name)) {
      byName.set(name, {
        name,
        slug: slugify(name),
        image: car.image || "",
      });
    }
  }

  let created = 0;
  let updated = 0;

  for (const entry of byName.values()) {
    const image =
      entry.image ||
      "https://www.pickles.com.au/used/static/images/default-pickles.webp";

    const existing = await Brand.findOne({
      where: {
        [Op.or]: [{ name: entry.name }, { slug: entry.slug }],
      },
    });

    if (existing) {
      const patch = {};
      if (!existing.image || existing.image.startsWith("/car-")) {
        patch.image = image;
      }
      if (existing.slug !== entry.slug) patch.slug = entry.slug;
      if (Object.keys(patch).length) {
        await existing.update(patch);
        updated += 1;
      }
    } else {
      await Brand.create({
        name: entry.name,
        slug: entry.slug,
        image,
      });
      created += 1;
    }
  }

  return { brands: byName.size, created, updated };
}

module.exports = { syncBrandsFromCars };