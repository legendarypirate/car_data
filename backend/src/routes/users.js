const { Router } = require("express");
const { Op } = require("sequelize");
const { sequelize } = require("../config/database");
const { User, serializeUser } = require("../models/User");
const { UserActivity } = require("../models/UserActivity");
const { Inquiry } = require("../models/Inquiry");
const { formatPhone, normalizePhone, isValidMnPhone } = require("../utils/phone");

const router = Router();

function adminSerialize(user, extras = {}) {
  const base = serializeUser(user);
  return {
    ...base,
    isActive: user.isActive,
    ...extras,
  };
}

router.get("/", async (_req, res, next) => {
  try {
    const users = await User.findAll({ order: [["createdAt", "DESC"]] });
    const [activityRows, inquiryRows] = await Promise.all([
      sequelize.query(
        `SELECT user_id AS "userId", COUNT(*)::int AS count FROM user_activities GROUP BY user_id`,
        { type: sequelize.QueryTypes.SELECT },
      ),
      sequelize.query(
        `SELECT user_id AS "userId", COUNT(*)::int AS count FROM inquiries WHERE user_id IS NOT NULL GROUP BY user_id`,
        { type: sequelize.QueryTypes.SELECT },
      ),
    ]);

    const activityMap = Object.fromEntries(
      activityRows.map((row) => [row.userId, Number(row.count)]),
    );
    const inquiryMap = Object.fromEntries(
      inquiryRows.map((row) => [row.userId, Number(row.count)]),
    );

    res.json(
      users.map((user) =>
        adminSerialize(user, {
          activityCount: activityMap[user.id] || 0,
          inquiryCount: inquiryMap[user.id] || 0,
        }),
      ),
    );
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Хэрэглэгч олдсонгүй" });
    }
    res.json(adminSerialize(user));
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Хэрэглэгч олдсонгүй" });
    }

    const updates = {};
    if (req.body.name != null) {
      const name = String(req.body.name).trim();
      if (!name) {
        return res.status(400).json({ message: "Нэр хоосон байж болохгүй" });
      }
      updates.name = name;
    }
    if (req.body.email != null) {
      const email = String(req.body.email).trim().toLowerCase();
      if (!email.includes("@")) {
        return res.status(400).json({ message: "Имэйл буруу байна" });
      }
      const taken = await User.findOne({
        where: { email, id: { [Op.ne]: user.id } },
      });
      if (taken) {
        return res.status(409).json({ message: "Имэйл бүртгэлтэй байна" });
      }
      updates.email = email;
    }
    if (req.body.phone != null) {
      const digits = normalizePhone(req.body.phone);
      if (!isValidMnPhone(digits)) {
        return res.status(400).json({ message: "Утасны дугаар буруу" });
      }
      updates.phone = formatPhone(digits);
    }
    if (req.body.isActive != null) {
      updates.isActive = Boolean(req.body.isActive);
    }

    if (Object.keys(updates).length) {
      await user.update(updates);
      await user.reload();
    }
    res.json(adminSerialize(user));
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Хэрэглэгч олдсонгүй" });
    }

    await sequelize.transaction(async (transaction) => {
      await UserActivity.destroy({ where: { userId: user.id }, transaction });
      await Inquiry.update(
        { userId: null },
        { where: { userId: user.id }, transaction },
      );
      await user.destroy({ transaction });
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;