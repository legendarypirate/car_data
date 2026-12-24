const { Router } = require("express");
const { requireAuth } = require("../middleware/auth");
const { UserActivity, ACTIVITY_TYPES } = require("../models/UserActivity");
const { Inquiry } = require("../models/Inquiry");
const { Car } = require("../models/Car");
const { serializeUser } = require("../models/User");

const router = Router();

router.use(requireAuth);

function activitySnapshot(car, body) {
  if (car) {
    return {
      carId: car.id,
      carUuid: car.uuid,
      carSlug: car.slug,
      carLabel: `${car.brand} ${car.name}`.trim(),
    };
  }
  return {
    carId: body.carId ?? null,
    carUuid: body.carUuid ?? null,
    carSlug: body.carSlug ?? null,
    carLabel: body.carLabel ?? body.car ?? null,
  };
}

router.get("/dashboard", async (req, res, next) => {
  try {
    const userId = req.userId;
    const [activities, inquiries, savedCount, priceCount] = await Promise.all([
      UserActivity.findAll({
        where: { userId },
        order: [["createdAt", "DESC"]],
        limit: 50,
      }),
      Inquiry.findAll({
        where: { userId },
        order: [["createdAt", "DESC"]],
        limit: 20,
      }),
      UserActivity.count({ where: { userId, type: "saved_car" } }),
      UserActivity.count({ where: { userId, type: "price_estimate" } }),
    ]);

    res.json({
      user: serializeUser(req.user),
      stats: {
        savedCars: savedCount,
        priceEstimates: priceCount,
        inquiries: inquiries.length,
        activityTotal: activities.length,
      },
      activities,
      inquiries,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/activities", async (req, res, next) => {
  try {
    const type = req.query.type;
    const where = { userId: req.userId };
    if (type && ACTIVITY_TYPES.includes(type)) where.type = type;

    const limit = Math.min(Number(req.query.limit) || 40, 100);
    const activities = await UserActivity.findAll({
      where,
      order: [["createdAt", "DESC"]],
      limit,
    });
    res.json(activities);
  } catch (err) {
    next(err);
  }
});

router.post("/activities", async (req, res, next) => {
  try {
    const type = String(req.body.type || "");
    if (!ACTIVITY_TYPES.includes(type)) {
      return res.status(400).json({ message: "Буруу activity төрөл" });
    }

    let car = null;
    if (req.body.carUuid) {
      car = await Car.findOne({ where: { uuid: req.body.carUuid } });
    } else if (req.body.carId) {
      car = await Car.findByPk(req.body.carId);
    } else if (req.body.carSlug) {
      car = await Car.findOne({ where: { slug: req.body.carSlug } });
    }

    const snap = activitySnapshot(car, req.body);
    const meta = req.body.meta && typeof req.body.meta === "object" ? req.body.meta : {};

    if (type === "saved_car") {
      const existing = await UserActivity.findOne({
        where: {
          userId: req.userId,
          type: "saved_car",
          ...(snap.carUuid
            ? { carUuid: snap.carUuid }
            : snap.carId
              ? { carId: snap.carId }
              : {}),
        },
      });
      if (existing) {
        return res.json(existing);
      }
    }

    const row = await UserActivity.create({
      userId: req.userId,
      type,
      ...snap,
      meta,
    });
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

router.delete("/activities/:id", async (req, res, next) => {
  try {
    const row = await UserActivity.findOne({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!row) {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    await row.destroy();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get("/inquiries", async (req, res, next) => {
  try {
    const inquiries = await Inquiry.findAll({
      where: { userId: req.userId },
      order: [["createdAt", "DESC"]],
    });
    res.json(inquiries);
  } catch (err) {
    next(err);
  }
});

module.exports = router;