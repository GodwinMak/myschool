// Event reminders. Every few minutes: events that start tomorrow (reminder sent from 16:00) and
// events that start today (from 06:00) go to everyone in that school, once per person per event.
// East Africa Time (UTC+3), the time zone of the schools.
const db = require("../models");
const { notifyUsers, schoolUserIds } = require("./notify");

const EAT = 3 * 3600e3;
const dayText = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

async function runOnce(now = Date.now()) {
  const local = new Date(now + EAT);
  const today = local.toISOString().slice(0, 10);
  const tomorrow = new Date(now + EAT + 864e5).toISOString().slice(0, 10);
  const hour = local.getUTCHours();
  const due = [];
  if (hour >= 6) due.push([today, "today"]);
  if (hour >= 16) due.push([tomorrow, "tomorrow"]);
  let sent = 0;
  for (const [date, when] of due) {
    const events = await db.calendar_event.findAll({ where: { start_date: date } });
    for (const e of events) {
      const ids = await schoolUserIds(e.school_id, ["ADMIN", "TEACHER", "PARENT"]);
      const where = [e.venue, e.activity].filter(Boolean).join(" · ");
      const got = await notifyUsers(ids, {
        school_id: e.school_id,
        type: "EVENT",
        title: `${when === "today" ? "Today" : "Tomorrow"}: ${e.title}`,
        body: [dayText(date), where].filter(Boolean).join(" · "),
        ref_id: e.id,
        key: `ev:${e.id}:${date}:${when}`,
      });
      sent += got.length;
    }
  }
  return sent;
}

let timer = null;
function start() {
  if (timer || process.env.DISABLE_REMINDERS === "1") return;
  const tick = () => runOnce().catch((e) => console.log("reminders failed:", e.message));
  setTimeout(tick, 30 * 1000);
  timer = setInterval(tick, 10 * 60 * 1000);
  if (timer.unref) timer.unref();
}

module.exports = { start, runOnce };
