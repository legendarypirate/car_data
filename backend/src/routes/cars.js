const { Router } = require("express");
const { Op, Sequelize } = require("sequelize");
const { Car } = require("../models");
const { serializeCarForApi, serializeCarsForApi } = require("../lib/serializeCar");

const router = Router();

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value),
  );
}

function findCarByParam(id) {
  if (isUuid(id)) return Car.findOne({ where: { uuid: id } });
  if (/^\d+$/.test(String(id))) return Car.findByPk(id);
  return Car.findOne({ where: { slug: id } });
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toCarPayload(body, { partial = false } = {}) {
  const payload = {};
  const fields = [
    "slug",
    "name",
    "brand",
    "year",
    "price",
    "type",
    "fuelType",
    "drivetrain",
    "rangeKm",
    "rangeLabel",
    "batteryKwh",
    "powerKw",
    "acceleration",
    "chargeMinutes",
    "seats",
    "color",
    "status",
    "badge",
    "badgeColor",
    "eta",
    "description",
    "image",
    "bodyLabel",
    "featured",
    "tabs",
    "source",
    "sourceUrl",
    "externalId",
  ];

  for (const field of fields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (body.highlights !== undefined) {
    payload.highlights = parseList(body.highlights);
  }
  if (body.gallery !== undefined) {
    payload.gallery = parseList(body.gallery);
  }
  if (payload.year !== undefined) payload.year = Number(payload.year);
  if (payload.price !== undefined) payload.price = Number(payload.price);
  if (payload.rangeKm !== undefined) payload.rangeKm = Number(payload.rangeKm);
  if (payload.batteryKwh !== undefined) {
    payload.batteryKwh = payload.batteryKwh === "" ? null : Number(payload.batteryKwh);
  }
  if (payload.powerKw !== undefined) payload.powerKw = Number(payload.powerKw);
  if (payload.chargeMinutes !== undefined) {
    payload.chargeMinutes =
      payload.chargeMinutes === "" ? null : Number(payload.chargeMinutes);
  }
  if (payload.seats !== undefined) payload.seats = Number(payload.seats);
  if (payload.featured !== undefined) {
    payload.featured = Boolean(payload.featured);
  }
  if (!payload.slug && payload.name && !partial) {
    payload.slug = slugify(`${payload.brand || ""} ${payload.name}`);
  }
  if (payload.gallery && payload.gallery.length === 0 && payload.image) {
    payload.gallery = [payload.image];
  }

  return payload;
}

router.get("/", async (req, res, next) => {
  try {
    const {
      search,
      status,
      brand,
      source,
      sort,
      page,
      limit,
      lite,
      featured,
      yearMin,
      yearMax,
      model,
      state: auState,
      wovr,
      lot,
      externalId,
    } = req.query;
    const where = {};
    const and = [];

    if (status) where.status = status;
    if (brand) where.brand = brand;
    if (source) where.source = source;
    if (featured === "true" || featured === "1") where.featured = true;

    const ymin = Number(yearMin);
    const ymax = Number(yearMax);
    if (Number.isFinite(ymin) && ymin > 0) and.push({ year: { [Op.gte]: ymin } });
    if (Number.isFinite(ymax) && ymax > 0) and.push({ year: { [Op.lte]: ymax } });

    const lotId = String(lot || externalId || "").trim();
    if (lotId) {
      and.push({
        [Op.or]: [
          { externalId: { [Op.iLike]: lotId } },
          { slug: { [Op.iLike]: `%${lotId}%` } },
        ],
      });
    }

    const modelQ = String(model || "").trim();
    if (modelQ) {
      and.push({ name: { [Op.iLike]: `%${modelQ}%` } });
    }

    const stateQ = String(auState || "").trim();
    if (stateQ) {
      and.push(
        Sequelize.where(Sequelize.cast(Sequelize.col("highlights"), "text"), {
          [Op.iLike]: `%${stateQ}%`,
        }),
      );
    }

    const wovrQ = String(wovr || "").trim().toLowerCase();
    if (wovrQ && wovrQ !== "all") {
      if (wovrQ === "repairable") {
        and.push({ bodyLabel: { [Op.iLike]: "%repairable%" } });
      } else if (wovrQ === "statutory") {
        and.push({ bodyLabel: { [Op.iLike]: "%statutory%" } });
      } else {
        and.push({ bodyLabel: { [Op.iLike]: `%${wovrQ}%` } });
      }
    }

    if (search) {
      and.push({
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { brand: { [Op.iLike]: `%${search}%` } },
          { slug: { [Op.iLike]: `%${search}%` } },
          { externalId: { [Op.iLike]: `%${search}%` } },
        ],
      });
    }

    if (and.length) where[Op.and] = and;

    let order = [
      ["featured", "DESC"],
      ["createdAt", "DESC"],
    ];
    if (sort === "price-asc") order = [["price", "ASC"], ["id", "DESC"]];
    else if (sort === "price-desc") order = [["price", "DESC"], ["id", "DESC"]];
    else if (sort === "year-desc") order = [["year", "DESC"], ["id", "DESC"]];
    else if (sort === "year-asc") order = [["year", "ASC"], ["id", "DESC"]];

    const attributes =
      lite === "1" || lite === "true"
        ? { exclude: ["tabs"] }
        : undefined;

    if (page !== undefined || limit !== undefined) {
      const pageNum = Math.max(Number(page) || 1, 1);
      const limitNum = Math.min(Math.max(Number(limit) || 50, 1), 200);
      const { rows, count } = await Car.findAndCountAll({
        where,
        order,
        attributes: attributes || { exclude: ["tabs"] },
        limit: limitNum,
        offset: (pageNum - 1) * limitNum,
      });

      return res.json({
        items: serializeCarsForApi(rows),
        total: count,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(Math.ceil(count / limitNum), 1),
      });
    }

    const cars = await Car.findAll({
      where,
      order,
      attributes,
    });

    res.json(serializeCarsForApi(cars));
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const car = await findCarByParam(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Машин олдсонгүй" });
    }
    res.json(serializeCarForApi(car));
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = toCarPayload(req.body);
    if (!payload.name || !payload.brand || !payload.price) {
      return res.status(400).json({ message: "Нэр, брэнд, үнэ шаардлагатай" });
    }
    const car = await Car.create(payload);
    res.status(201).json(car);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const car = await Car.findByPk(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Машин олдсонгүй" });
    }
    await car.update(toCarPayload(req.body, { partial: true }));
    res.json(car);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const car = await Car.findByPk(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Машин олдсонгүй" });
    }
    await car.destroy();
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
