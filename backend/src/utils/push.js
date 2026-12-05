// Phone notifications through Expo's push service. Best effort: a failure never blocks a message.
const db = require("../models");

const URL = "https://exp.host/--/api/v2/push/send";
const isExpoToken = (t) => typeof t === "string" && /^(Exponent|Expo)PushToken\[[^\]]+\]$/.test(t);

async function sendToUsers(userIds, { title, body, data, channel }) {
  try {
    const ids = [...new Set(userIds)].filter(Boolean);
    if (!ids.length) return;
    const rows = await db.push_token.findAll({ where: { user_id: ids } });
    const tokens = rows.map((r) => r.token).filter(isExpoToken);
    if (!tokens.length) return;
    for (let i = 0; i < tokens.length; i += 100) {
      const chunk = tokens.slice(i, i + 100);
      const res = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(chunk.map((to) => ({ to, title, body, data, sound: "default", priority: "high", channelId: channel || "chat" }))),
      });
      const json = await res.json().catch(() => null);
      // a phone that uninstalled the app: forget its token
      const dead = [];
      ((json && json.data) || []).forEach((t, k) => { if (t && t.status === "error" && t.details && t.details.error === "DeviceNotRegistered") dead.push(chunk[k]); });
      if (dead.length) await db.push_token.destroy({ where: { token: dead } });
    }
  } catch (e) {
    console.log("push failed:", e.message);
  }
}

module.exports = { sendToUsers, isExpoToken };
