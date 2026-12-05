// Notification list of the signed-in person, and school announcements.
// Who may post: the admin and teachers with the HEAD_TEACHER, ACADEMIC or DISCIPLINE role
// (can.post_announcements). Parents read what is for parents (or all), teachers what is for
// teachers (or all); the people who may post see everything, so they can manage it.
const { Op } = require("sequelize");
const db = require("../models");
const { loadAccess } = require("../utils/teacherAccess");
const { notifyUsers, schoolUserIds } = require("../utils/notify");

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const AUDIENCES = ["PARENTS", "TEACHERS", "ALL", "SELECTED"];
const MAX_SELECTED = 500;
const school = (req) => {
  const id = req.user && req.user.school_id;
  if (!id || !["ADMIN", "TEACHER", "PARENT"].includes(req.user.role)) throw fail(403, "Only school users have notifications", "FORBIDDEN_ROLE");
  return id;
};
const canPost = (a) => a.admin || a.head || a.academic || a.discipline;
const ROLE_LABEL = (a) => (a.admin ? "Admin" : [a.head && "Head teacher", a.academic && "Academic", a.discipline && "Discipline"].filter(Boolean).join(" · ") || "Teacher");

const nview = (n) => ({ id: n.id, type: n.type, title: n.title, body: n.body || "", ref_id: n.ref_id || null, read: !!n.read_at, created_at: n.createdAt });
const aview = (a, mine, extra = {}) => ({ id: a.id, title: a.title, body: a.body, audience: a.audience, author_name: a.author_name || "", author_role: a.author_role || "", created_at: a.createdAt, mine, recipient_count: null, to: "", ...extra });
const fullName = (u) => `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email || "";

exports.list = async (req, res) => {
  try {
    school(req);
    const rows = await db.notification.findAll({ where: { user_id: req.user.id }, order: [["createdAt", "DESC"]], limit: Math.min(Number(req.query.limit) || 50, 100) });
    const unread = await db.notification.count({ where: { user_id: req.user.id, read_at: null } });
    res.json({ unread, notifications: rows.map(nview) });
  } catch (e) { sendError(res, e); }
};

exports.unread = async (req, res) => {
  try {
    school(req);
    res.json({ unread: await db.notification.count({ where: { user_id: req.user.id, read_at: null } }) });
  } catch (e) { sendError(res, e); }
};

// body: { ids: [...] } marks those read, { all: true } marks everything read
exports.markRead = async (req, res) => {
  try {
    school(req);
    const where = { user_id: req.user.id, read_at: null };
    if (!req.body || !req.body.all) {
      const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids.map(String) : [];
      if (!ids.length) throw fail(400, "Nothing to mark", "BAD_FIELD");
      where.id = ids;
    }
    await db.notification.update({ read_at: new Date() }, { where });
    res.json({ unread: await db.notification.count({ where: { user_id: req.user.id, read_at: null } }) });
  } catch (e) { sendError(res, e); }
};

exports.listAnnouncements = async (req, res) => {
  try {
    const sid = school(req);
    const a = await loadAccess(req);
    const poster = canPost(a);
    const where = { school_id: sid };
    if (!poster) {
      const mine = (await db.announcement_recipient.findAll({ where: { user_id: req.user.id }, attributes: ["announcement_id"] })).map((r) => r.announcement_id);
      const groups = req.user.role === "PARENT" ? ["PARENTS", "ALL"] : ["TEACHERS", "ALL"];
      where[Op.or] = [{ audience: groups }, ...(mine.length ? [{ audience: "SELECTED", id: mine }] : [])];
    }
    const rows = await db.announcement.findAll({ where, order: [["createdAt", "DESC"]], limit: 100 });
    // Posters also see how many people a chosen-people announcement went to, and the first names.
    const extra = {};
    const picked = rows.filter((r) => r.audience === "SELECTED");
    if (poster && picked.length) {
      const links = await db.announcement_recipient.findAll({ where: { announcement_id: picked.map((r) => r.id) } });
      const users = await db.user.findAll({ where: { id: [...new Set(links.map((l) => l.user_id))] }, attributes: ["id", "first_name", "last_name", "email"] });
      const nameOf = new Map(users.map((u) => [String(u.id), fullName(u)]));
      for (const r of picked) {
        const mineLinks = links.filter((l) => String(l.announcement_id) === String(r.id));
        const names = mineLinks.map((l) => nameOf.get(String(l.user_id))).filter(Boolean);
        extra[r.id] = { recipient_count: mineLinks.length, to: names.slice(0, 3).join(", ") + (names.length > 3 ? ` +${names.length - 3} more` : "") };
      }
    }
    res.json({ can_post: poster, announcements: rows.map((r) => aview(r, String(r.author_id) === String(req.user.id), extra[r.id] || {})) });
  } catch (e) { sendError(res, e); }
};

// People a poster can pick: parents (with their children) and teachers of the school.
// ?q= filters by name or email, ?role=PARENT|TEACHER by kind.
exports.recipients = async (req, res) => {
  try {
    const sid = school(req);
    const a = await loadAccess(req);
    if (!canPost(a)) throw fail(403, "Only the admin and head, academic or discipline teachers can post announcements", "FORBIDDEN_ROLE");
    const role = String(req.query.role || "").toUpperCase();
    const roles = ["PARENT", "TEACHER"].includes(role) ? [role] : ["PARENT", "TEACHER"];
    const q = String(req.query.q || "").trim().toLowerCase();
    const users = await db.user.findAll({ where: { school_id: sid, role: roles, status: true }, attributes: ["id", "first_name", "last_name", "email", "role"], order: [["first_name", "ASC"], ["last_name", "ASC"]], limit: 2000 });
    const parents = await db.parent.findAll({ where: { user_id: users.filter((u) => u.role === "PARENT").map((u) => u.id) }, attributes: ["id", "user_id"] });
    const kids = parents.length ? await db.student.findAll({ where: { parent_id: parents.map((p) => p.id) }, attributes: ["id", "parent_id", "user_id"] }) : [];
    const kidUsers = kids.length ? await db.user.findAll({ where: { id: kids.map((k) => k.user_id) }, attributes: ["id", "first_name", "last_name"] }) : [];
    const kidName = new Map(kidUsers.map((u) => [String(u.id), fullName(u)]));
    const byParentUser = new Map(parents.map((p) => [String(p.id), String(p.user_id)]));
    const children = new Map();
    for (const k of kids) {
      const pu = byParentUser.get(String(k.parent_id));
      if (!pu) continue;
      children.set(pu, [...(children.get(pu) || []), kidName.get(String(k.user_id))].filter(Boolean));
    }
    let list = users.map((u) => ({ id: u.id, name: fullName(u), email: u.email || "", role: u.role, children: children.get(String(u.id)) || [] }));
    if (q) list = list.filter((p) => `${p.name} ${p.email} ${p.children.join(" ")}`.toLowerCase().includes(q));
    res.json({ people: list.slice(0, 300), total: list.length });
  } catch (e) { sendError(res, e); }
};

exports.createAnnouncement = async (req, res) => {
  try {
    const sid = school(req);
    const a = await loadAccess(req);
    if (!canPost(a)) throw fail(403, "Only the admin and head, academic or discipline teachers can post announcements", "FORBIDDEN_ROLE");
    const title = String(req.body.title || "").trim().replace(/\s+/g, " ");
    const body = String(req.body.body || "").trim();
    const audience = String(req.body.audience || "ALL").toUpperCase();
    if (title.length < 2) throw fail(400, "Write a title of at least 2 characters", "BAD_FIELD");
    if (title.length > 150) throw fail(400, "The title is too long (at most 150 characters)", "BAD_FIELD");
    if (body.length < 2) throw fail(400, "Write the message", "BAD_FIELD");
    if (body.length > 5000) throw fail(400, "The message is too long (at most 5000 characters)", "BAD_FIELD");
    if (!AUDIENCES.includes(audience)) throw fail(400, "Choose who receives it: parents, teachers, everyone or chosen people", "BAD_AUDIENCE");
    let picked = [];
    if (audience === "SELECTED") {
      const raw = Array.isArray(req.body.recipient_ids) ? [...new Set(req.body.recipient_ids.map(String))] : [];
      if (!raw.length) throw fail(400, "Choose at least one person", "BAD_RECIPIENTS");
      if (raw.length > MAX_SELECTED) throw fail(400, `You can choose at most ${MAX_SELECTED} people`, "BAD_RECIPIENTS");
      const found = await db.user.findAll({ where: { id: raw, school_id: sid, role: ["PARENT", "TEACHER"], status: true }, attributes: ["id"] });
      if (found.length !== raw.length) throw fail(400, "Some chosen people are not parents or teachers of this school", "BAD_RECIPIENTS");
      picked = found.map((f) => f.id);
    }
    const me = await db.user.findByPk(req.user.id, { attributes: ["first_name", "last_name"] });
    const name = me ? `${me.first_name || ""} ${me.last_name || ""}`.trim() : "";
    const ann = await db.announcement.create({ school_id: sid, author_id: req.user.id, author_name: name, author_role: ROLE_LABEL(a), title, body, audience });
    if (audience === "SELECTED") await db.announcement_recipient.bulkCreate(picked.map((user_id) => ({ announcement_id: ann.id, user_id })));
    const roles = audience === "PARENTS" ? ["PARENT"] : audience === "TEACHERS" ? ["TEACHER"] : ["PARENT", "TEACHER"];
    const ids = (audience === "SELECTED" ? picked : await schoolUserIds(sid, roles)).filter((id) => String(id) !== String(req.user.id));
    const sent = await notifyUsers(ids, { school_id: sid, type: "ANNOUNCEMENT", title, body, ref_id: ann.id });
    res.status(201).json({ announcement: aview(ann, true, audience === "SELECTED" ? { recipient_count: picked.length } : {}), notified: sent.length });
  } catch (e) { sendError(res, e); }
};

exports.removeAnnouncement = async (req, res) => {
  try {
    const sid = school(req);
    const a = await loadAccess(req);
    const row = await db.announcement.findOne({ where: { id: req.params.id, school_id: sid } });
    if (!row) throw fail(404, "Announcement not found", "NOT_FOUND");
    if (!(a.admin || String(row.author_id) === String(req.user.id))) throw fail(403, "You can only delete your own announcements", "FORBIDDEN_ROLE");
    await db.notification.destroy({ where: { type: "ANNOUNCEMENT", ref_id: row.id } });
    await db.announcement_recipient.destroy({ where: { announcement_id: row.id } });
    await row.destroy();
    res.json({ ok: true });
  } catch (e) { sendError(res, e); }
};
