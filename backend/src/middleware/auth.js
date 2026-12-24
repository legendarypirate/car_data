const crypto = require("crypto");
const { User } = require("../models/User");

const AUTH_SECRET = process.env.AUTH_SECRET || "autobridge-dev-auth-secret";
const revokedTokens = new Set();

function signToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ userId, iat: Date.now() }),
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySignedToken(token) {
  const [payload, sig] = String(token || "").split(".");
  if (!payload || !sig || revokedTokens.has(token)) return null;

  const expected = crypto.createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");
  if (sig !== expected) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.userId ?? null;
  } catch {
    return null;
  }
}

function issueToken(userId) {
  return signToken(userId);
}

function revokeToken(token) {
  if (token) revokedTokens.add(token);
}

async function resolveUserFromToken(token) {
  const userId = verifySignedToken(token);
  if (!userId) return null;
  const user = await User.findByPk(userId);
  if (!user || !user.isActive) return null;
  return user;
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Нэвтрэх шаардлагатай" });
    }
    const token = header.slice(7);
    const user = await resolveUserFromToken(token);
    if (!user) {
      return res.status(401).json({ message: "Хүчинтэй бус token" });
    }
    req.user = user;
    req.userId = user.id;
    next();
  } catch (err) {
    next(err);
  }
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    const token = header.slice(7);
    const userId = verifySignedToken(token);
    if (userId) req.userId = userId;
  }
  next();
}

module.exports = {
  issueToken,
  revokeToken,
  requireAuth,
  optionalAuth,
  resolveUserFromToken,
};