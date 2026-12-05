const crypto = require("crypto");
const db = require("../models");

const hash = (raw) => crypto.createHash("sha256").update(String(raw)).digest("hex");

// Only the SHA-256 of the token is stored, so a database leak does not hand out usable links.
// One live token per account: issuing a new one invalidates the previous one.
const issueResetToken = async (accountId, options = {}) => {
  const raw = crypto.randomBytes(32).toString("hex");
  await db.token.destroy({ where: { user_id: accountId }, ...options });
  await db.token.create({ user_id: accountId, token: hash(raw) }, options);
  return raw;
};

// Returns true once, if the token is valid, belongs to this account and is not expired.
const consumeResetToken = async (accountId, raw, maxAgeMs = 24 * 60 * 60 * 1000) => {
  if (!raw) return false;
  const row = await db.token.findOne({ where: { user_id: accountId, token: hash(raw) } });
  if (!row) return false;
  const age = Date.now() - new Date(row.createdAt).getTime();
  await row.destroy(); // single use, even when expired
  return age <= maxAgeMs;
};

const buildResetLink = (email, rawToken) => {
  const base = (process.env.FRONTEND_URL || process.env.BASE_URL || "").replace(/\/$/, "");
  return `${base}/change-password?email=${encodeURIComponent(email)}&token=${rawToken}`;
};

module.exports = { issueResetToken, consumeResetToken, buildResetLink };
