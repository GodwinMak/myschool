// School calendar: dated events in a table (date, event, participants, activity, venue).
// Everyone in the school can read it; only the school admin changes it. Events of kind EXAM can
// be chosen when exams are created, and then fix the type and the days of those exams.
const { Op } = require("sequelize");
const db = require("../../models");
const { typeForEvent } = require("../../utils/examTypes");

const CalendarEvent = db.calendar_event;
const KINDS = ["EVENT", "HOLIDAY", "EXAM", "SPORTS", "MEETING"];
const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const ymd = (d) => new Date(d).toISOString().slice(0, 10);
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) && !Number.isNaN(Date.parse(v));
const schoolOf = (req, write) => {
  const id = req.user && req.user.school_id;
  if (!id || (write && req.user.role !== "ADMIN")) throw fail(403, write ? "Only a school admin can change the calendar" : "Only school users can see the calendar", "FORBIDDEN_ROLE");
  return id;
};
const text = (v, max, label, required) => {
  const t = String(v ?? "").trim().replace(/\s+/g, " ");
  if (required && t.length < 2) throw fail(400, `${label} must be at least 2 characters`, "BAD_FIELD");
  if (t.length > max) throw fail(400, `${label} is too long (at most ${max} characters)`, "BAD_FIELD");
  return t || null;
};

const clean = async (b, schoolId) => {
  const title = text(b.title, 150, "Event name", true);
  if (!isDay(b.start_date)) throw fail(400, "Choose the date of the event", "BAD_DATE");
  const end = b.end_date ? b.end_date : b.start_date;
  if (!isDay(end)) throw fail(400, "The end date is not a valid date", "BAD_DATE");
  if (end < b.start_date) throw fail(400, "The end date cannot be before the start date", "BAD_DATE");
  const kind = b.kind || "EVENT";
  if (!KINDS.includes(kind)) throw fail(400, "Unknown kind of event", "BAD_KIND");
  return {
    title,
    start_date: b.start_date,
    end_date: end,
    kind,
    participants: text(b.participants, 200, "Participants"),
    activity: text(b.activity, 300, "Activity"),
    venue: text(b.venue, 150, "Venue"),
  };
};

const view = (e, types, used) => ({
  id: e.id,
  title: e.title,
  start_date: ymd(e.start_date),
  end_date: ymd(e.end_date),
  kind: e.kind,
  exam_type_id: e.exam_type_id || null,
  exam_type: e.exam_type_id && types[e.exam_type_id] ? types[e.exam_type_id] : null,
  participants: e.participants || "",
  activity: e.activity || "",
  venue: e.venue || "",
  exams: used[e.id] || 0,
});

// GET /api/calendar?year=2026   (events that touch that year, oldest first)
exports.list = async (req, res) => {
  try {
    const schoolId = schoolOf(req, false);
    const year = Number(req.query.year) || new Date(Date.now() + 3 * 3600e3).getUTCFullYear();
    const events = await CalendarEvent.findAll({
      where: { school_id: schoolId, start_date: { [Op.lte]: `${year}-12-31` }, end_date: { [Op.gte]: `${year}-01-01` } },
      order: [["start_date", "ASC"], ["title", "ASC"]],
    });
    const typeRows = await db.exam_type.findAll({ where: { school_id: schoolId } });
    const types = Object.fromEntries(typeRows.map((t) => [t.id, t.name]));
    const usedRows = events.length ? await db.exam.findAll({ where: { event_id: events.map((e) => e.id) }, attributes: ["event_id"] }) : [];
    const used = {};
    usedRows.forEach((r) => (used[r.event_id] = (used[r.event_id] || 0) + 1));
    res.json({ year, events: events.map((e) => view(e, types, used)) });
  } catch (e) {
    sendError(res, e);
  }
};

exports.create = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const data = await clean(req.body || {}, schoolId);
    const e = await CalendarEvent.create({ ...data, school_id: schoolId });
    // an exam on the calendar is a type of examination: it gets the exam type of its name
    if (e.kind === "EXAM") await e.update({ exam_type_id: (await typeForEvent(db, schoolId, e)).id });
    res.status(201).json({ message: "Event added", event: view(e, {}, {}) });
  } catch (e) {
    sendError(res, e);
  }
};

const own = async (req, schoolId) => {
  const e = await CalendarEvent.findOne({ where: { id: String(req.params.id), school_id: schoolId } }).catch(() => null);
  if (!e) throw fail(404, "Event not found", "NOT_FOUND");
  return e;
};

exports.update = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const e = await own(req, schoolId);
    const data = await clean(req.body || {}, schoolId);
    const used = await db.exam.count({ where: { event_id: e.id } });
    if (used && (data.kind !== "EXAM" || data.start_date > ymd(e.start_date) || data.end_date < ymd(e.end_date))) {
      throw fail(409, `${used} exam${used === 1 ? " is" : "s are"} linked to this event, so it must stay an exam event covering its current days (you can still extend it)`, "EVENT_HAS_EXAMS");
    }
    await e.update({ ...data, exam_type_id: null });
    if (e.kind === "EXAM") {
      const type = await typeForEvent(db, schoolId, e);
      await e.update({ exam_type_id: type.id });
      // exams of this event follow it when the event is renamed
      if (used) await db.exam.update({ exam_type_id: type.id }, { where: { event_id: e.id } });
    }
    res.json({ message: "Event updated" });
  } catch (e) {
    sendError(res, e);
  }
};

exports.remove = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const e = await own(req, schoolId);
    const used = await db.exam.count({ where: { event_id: e.id } });
    if (used) throw fail(409, `${used} exam${used === 1 ? " is" : "s are"} linked to this event, so it cannot be deleted`, "EVENT_HAS_EXAMS");
    await e.destroy();
    res.json({ message: "Event deleted" });
  } catch (e) {
    sendError(res, e);
  }
};
