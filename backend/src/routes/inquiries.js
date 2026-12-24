const { Router } = require("express");
const { Inquiry, Car } = require("../models");
const { optionalAuth } = require("../middleware/auth");
const { UserActivity } = require("../models/UserActivity");

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const inquiries = await Inquiry.findAll({
      order: [["createdAt", "DESC"]],
    });
    res.json(inquiries);
  } catch (error) {
    next(error);
  }
});

router.post("/", optionalAuth, async (req, res, next) => {
  try {
    const { name, email, phone, car, notes, carUuid, carId, carSlug } = req.body;
    if (!name || !phone || !car) {
      return res.status(400).json({ message: "Нэр, утас, машин шаардлагатай" });
    }

    let resolvedCar = null;
    if (carUuid) resolvedCar = await Car.findOne({ where: { uuid: carUuid } });
    else if (carId) resolvedCar = await Car.findByPk(carId);
    else if (carSlug) resolvedCar = await Car.findOne({ where: { slug: carSlug } });

    const inquiry = await Inquiry.create({
      name,
      email: email?.trim() || "-",
      phone,
      car,
      notes,
      userId: req.userId || null,
      carId: resolvedCar?.id ?? carId ?? null,
      carUuid: resolvedCar?.uuid ?? carUuid ?? null,
    });

    if (req.userId) {
      await UserActivity.create({
        userId: req.userId,
        type: "inquiry",
        carId: inquiry.carId,
        carUuid: inquiry.carUuid,
        carSlug: resolvedCar?.slug ?? carSlug ?? null,
        carLabel: car,
        meta: { inquiryId: inquiry.id, notes: notes || null },
      });
    }

    res.status(201).json(inquiry);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: "Хүсэлт олдсонгүй" });
    }
    if (req.body.status) {
      inquiry.status = req.body.status;
    }
    await inquiry.save();
    res.json(inquiry);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: "Хүсэлт олдсонгүй" });
    }
    await inquiry.destroy();
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
