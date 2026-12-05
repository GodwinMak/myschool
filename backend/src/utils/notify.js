// Puts an item in people's notification lists, tells open browsers/apps live and sends a phone push.
// Best effort: a failure here never blocks what the user was doing.
const db = require("../models");
const realtime = require("../realtime");
const { sendToUsers } = require("./push");

// users: array of user ids. key (optional) makes the item once-per-person: a second call with the
// same key skips people who already have it. Returns the ids that really got it.
async function notifyUsers(userIds, { school_id, type, title, body, ref_id, key, push = true }) {
  try {
    let ids = [...new Set((userIds || []).map(String))].filter(Boolean);
    if (!ids.length) return [];
    if (key) {
      const have = await db.notification.findAll({ where: { user_id: ids, dedupe_key: key }, attributes: ["user_id"] });
      const skip = new Set(have.map((h) => String(h.user_id)));
      ids = ids.filter((i) => !skip.has(i));
      if (!ids.length) return [];
    }
    const short = body ? String(body).slice(0, 500) : null;
    await db.notification.bulkCreate(ids.map((user_id) => ({ user_id, school_id: school_id || null, type, title: String(title).slice(0, 200), body: short, ref_id: ref_id || null, dedupe_key: key || null })), { ignoreDuplicates: true });
    realtime.emitTo(ids, "notification:new", { type, title });
    if (push) await sendToUsers(ids, { title, body: short ? short.slice(0, 140) : undefined, data: { type, ref_id: ref_id || null }, channel: "alerts" });
    return ids;
  } catch (e) {
    console.log("notify failed:", e.message);
    return [];
  }
}

// ids of the people in a school with these roles (only accounts that can sign in)
async function schoolUserIds(school_id, roles) {
  const rows = await db.user.findAll({ where: { school_id, role: roles, status: true }, attributes: ["id"] });
  return rows.map((r) => r.id);
}

module.exports = { notifyUsers, schoolUserIds };
