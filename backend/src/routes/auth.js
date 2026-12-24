const { Router } = require("express");
const { User, serializeUser } = require("../models/User");
const {
  issueToken,
  optionalAuth,
  requireAuth,
  revokeToken,
} = require("../middleware/auth");
const { formatPhone, isValidMnPhone, normalizePhone } = require("../utils/phone");
const {
  consumeVerifySession,
  createVerifyMnSession,
  getRememberedSession,
  getVerifyMnSession,
  pruneVerifySessions,
  rememberVerifySession,
} = require("../services/verifyMn");

const router = Router();

async function findUserByPhone(phone) {
  const digits = normalizePhone(phone);
  const users = await User.findAll({ where: { isActive: true } });
  return users.find((u) => normalizePhone(u.phone) === digits) || null;
}

async function resolveVerifiedCustomer(phone) {
  const digits = normalizePhone(phone);
  let user = await findUserByPhone(digits);
  if (!user) {
    user = await User.findOne({
      where: { email: `phone-${digits}@auscars.internal` },
    });
  }
  if (!user) {
    user = await User.findOne({
      where: { email: `phone-${digits}@autobridge.internal` },
    });
  }
  if (!user) {
    user = await User.create({
      name: `Хэрэглэгч ${digits.slice(-4)}`,
      phone: formatPhone(digits),
      email: `phone-${digits}@auscars.internal`,
      isActive: true,
      phoneVerifiedAt: new Date(),
    });
  } else if (!user.phoneVerifiedAt) {
    await user.update({
      phone: formatPhone(digits),
      phoneVerifiedAt: new Date(),
    });
  }
  return user;
}

async function attachVerifiedPhoneToUser(userId, phone) {
  const digits = normalizePhone(phone);
  const user = await User.findByPk(userId);
  if (!user) {
    const err = new Error("Хэрэглэгч олдсонгүй");
    err.statusCode = 404;
    throw err;
  }

  const taken = await findUserByPhone(digits);
  if (taken && taken.id !== user.id) {
    const err = new Error("Энэ утас өөр бүртгэлд холбогдсон байна");
    err.statusCode = 409;
    throw err;
  }

  await user.update({
    phone: formatPhone(digits),
    phoneVerifiedAt: new Date(),
  });
  return user;
}

function sendAuthError(res, err) {
  const status = err.statusCode || 500;
  return res.status(status).json({ message: err.message || "Алдаа гарлаа" });
}

router.post("/verify/start", optionalAuth, async (req, res) => {
  try {
    pruneVerifySessions();
    const phone = normalizePhone(req.body.phone);
    if (!isValidMnPhone(phone)) {
      return res.status(400).json({
        message: "Монгол утасны дугаар буруу (8 орон, 6-9-өөр эхэлнэ)",
      });
    }

    const session = await createVerifyMnSession(phone);
    const meta = { phone };
    if (req.userId) {
      meta.userId = req.userId;
      meta.linkExistingAccount = true;
    }
    rememberVerifySession(session.sessionId, meta);

    const displayInstruction =
      session.displayInstruction ||
      `Та өөрийн ${phone} дугаараас 144773 дугаарт "${session.text}" гэж SMS илгээнэ үү.`;

    res.json({
      sessionId: session.sessionId,
      phone: session.phone,
      shortcode: session.shortcode,
      text: session.text,
      smsUri: session.smsUri,
      displayInstruction,
      expiresAt: session.expiresAt,
    });
  } catch (err) {
    sendAuthError(res, err);
  }
});

router.get("/verify/:sessionId", async (req, res) => {
  try {
    const sessionId = String(req.params.sessionId || "");
    const local = getRememberedSession(sessionId);
    if (!local) {
      return res.status(404).json({ message: "SESSION олдсонгүй" });
    }

    const remote = await getVerifyMnSession(sessionId);
    const sessionStatus = remote.sessionStatus || "PENDING";

    if (sessionStatus !== "VERIFIED") {
      return res.json({
        sessionId,
        sessionStatus,
        expiresAt: remote.expiresAt || null,
      });
    }

    let user;
    if (local.userId && local.linkExistingAccount) {
      user = await attachVerifiedPhoneToUser(local.userId, local.phone);
    } else {
      user = await resolveVerifiedCustomer(local.phone);
    }
    consumeVerifySession(sessionId);
    const token = issueToken(user.id);
    res.json({
      sessionId,
      sessionStatus: "VERIFIED",
      verifiedAt: remote.verifiedAt || null,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    sendAuthError(res, err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    res.json(serializeUser(req.user));
  } catch (err) {
    next(err);
  }
});

router.patch("/me", requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name) updates.name = String(req.body.name).trim();
    if (req.body.email) {
      const email = String(req.body.email).trim().toLowerCase();
      if (email.includes("@")) updates.email = email;
    }
    if (Object.keys(updates).length) {
      await req.user.update(updates);
      await req.user.reload();
    }
    res.json(serializeUser(req.user));
  } catch (err) {
    next(err);
  }
});

router.post("/logout", requireAuth, (req, res) => {
  const token = (req.headers.authorization || "").slice(7);
  if (token) revokeToken(token);
  res.json({ ok: true });
});

module.exports = router;