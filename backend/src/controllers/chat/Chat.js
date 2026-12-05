// Teacher <-> parent chat (inbox + groups). REST does the work; sockets only push what happened.
// Everything is limited to the school in the token and to people the rule in utils/chatAccess allows.
const { Op } = require("sequelize");
const files = require("../../utils/chatFiles");
const db = require("../../models");
const { emitTo, isOnline } = require("../../realtime");
const push = require("../../utils/push");
const { allPeopleOfSchool, fullName, parentsVisibleToTeacher, teachersVisibleToParent, canChat } = require("../../utils/chatAccess");

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const isUuid = (v) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const MAX_BODY = 2000;

const me = (req) => {
  const u = req.user || {};
  if (!u.school_id || !["ADMIN", "TEACHER", "PARENT"].includes(u.role)) throw fail(403, "Chat is for the school admin, teachers and parents", "FORBIDDEN_ROLE");
  return { id: u.id, role: u.role, school_id: u.school_id };
};
const roleName = (r) => (r === "TEACHER" ? "Teacher" : r === "ADMIN" ? "Admin" : "Parent");

const membership = async (convId, userId) => {
  if (!isUuid(convId)) throw fail(404, "Conversation not found", "NOT_FOUND");
  const m = await db.chat_member.findOne({ where: { conversation_id: convId, user_id: userId } });
  const c = m && (await db.chat_conversation.findByPk(convId));
  if (!c) throw fail(404, "Conversation not found", "NOT_FOUND");
  return { m, c };
};

const peopleOf = async (userIds) => {
  const users = userIds.length ? await db.user.findAll({ where: { id: userIds }, attributes: ["id", "first_name", "middle_name", "last_name", "username", "role"] }) : [];
  return Object.fromEntries(users.map((u) => [u.id, { id: u.id, name: fullName(u), role: u.role }]));
};
const mentionIds = (m) => { try { const v = JSON.parse(m.mentions || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const kindOf = (mime) => (String(mime).startsWith("image/") ? "image" : String(mime).startsWith("video/") ? "video" : "file");
// the little quoted block above a reply: who wrote the original and the start of it
const replyView = (p, names) => ({
  id: p.id, sender_id: p.sender_id, sender_name: names[p.sender_id] ? names[p.sender_id].name : "Former member",
  deleted: !!p.deleted_at, body: p.deleted_at ? "" : String(p.body || "").slice(0, 140),
  file_kind: !p.deleted_at && p.file_key ? kindOf(p.file_mime) : null, file_name: !p.deleted_at && p.file_key ? p.file_name : null,
});
// the messages the given ones answer: [rows]
const replyParents = async (rows) => {
  const ids = [...new Set(rows.map((m) => m.reply_to_id).filter(Boolean))];
  return ids.length ? db.chat_message.findAll({ where: { id: ids } }) : [];
};
const messageView = (m, names, replies = {}) => m.deleted_at ? ({
  id: m.id, conversation_id: m.conversation_id, sender_id: m.sender_id,
  sender_name: names[m.sender_id] ? names[m.sender_id].name : "Former member",
  body: "", created_at: m.createdAt, deleted: true, mentions: [], file: null, reply: null,
}) : ({
  mentions: mentionIds(m).filter((id) => names[id]).map((id) => ({ user_id: id, name: names[id].name })),
  id: m.id, conversation_id: m.conversation_id, sender_id: m.sender_id,
  sender_name: names[m.sender_id] ? names[m.sender_id].name : "Former member",
  body: m.body, created_at: m.createdAt,
  file: m.file_key ? { name: m.file_name, mime: m.file_mime, size: m.file_size, kind: kindOf(m.file_mime) } : null,
  reply: m.reply_to_id ? replies[m.reply_to_id] || null : null,
});

// the messages this person deleted "for me"
const hiddenIds = async (convId, userId) => (await db.chat_message_hide.findAll({ where: { conversation_id: convId, user_id: userId }, attributes: ["message_id"] })).map((h) => h.message_id);

// one row of the conversation list
const summaries = async (userId, convIds) => {
  const convs = await db.chat_conversation.findAll({ where: { id: convIds } });
  const members = await db.chat_member.findAll({ where: { conversation_id: convIds } });
  const people = await peopleOf([...new Set(members.map((m) => m.user_id))]);
  const out = [];
  for (const c of convs) {
    const ms = members.filter((m) => m.conversation_id === c.id);
    const mine = ms.find((m) => m.user_id === userId);
    const cleared = mine && mine.cleared_at ? mine.cleared_at : null;
    const hid = await hiddenIds(c.id, userId);
    const notHidden = hid.length ? { id: { [Op.notIn]: hid } } : {};
    const last = await db.chat_message.findOne({ where: { conversation_id: c.id, ...notHidden, ...(cleared ? { createdAt: { [Op.gt]: cleared } } : {}) }, order: [["createdAt", "DESC"]] });
    const unread = await db.chat_message.count({ where: { conversation_id: c.id, ...notHidden, deleted_at: null, sender_id: { [Op.ne]: userId }, ...(mine && mine.last_read_at ? { createdAt: { [Op.gt]: mine.last_read_at } } : {}) } });
    const unreadMentions = c.type === "GROUP" ? await db.chat_message.count({ where: { conversation_id: c.id, ...notHidden, deleted_at: null, sender_id: { [Op.ne]: userId }, mentions: { [Op.like]: `%"${userId}"%` }, ...(mine && mine.last_read_at ? { createdAt: { [Op.gt]: mine.last_read_at } } : {}) } }) : 0;
    const other = c.type === "DIRECT" ? people[(ms.find((m) => m.user_id !== userId) || {}).user_id] : null;
    out.push({
      id: c.id, type: c.type,
      title: c.type === "GROUP" ? c.title : other ? other.name : "Former member",
      other_user_id: other ? other.id : null,
      subtitle: c.type === "GROUP" ? `${ms.length} members` : other ? roleName(other.role) : "",
      member_count: ms.length,
      owner: !!(mine && mine.role === "OWNER"),
      last_message: last ? messageView(last, people) : null,
      last_message_at: last ? last.createdAt : cleared || c.createdAt,
      hidden: !!(cleared && !last && c.type === "DIRECT"), // deleted by me and nothing new since
      unread,
      unread_mentions: unreadMentions,
    });
  }
  out.sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));
  return out;
};

// ---- ticks and presence ------------------------------------------------------------------
// everyone in the conversation hears "this person has now received / read up to here"
const emitReceipt = async (convId, userId, fields) => {
  const ids = (await db.chat_member.findAll({ where: { conversation_id: convId }, attributes: ["user_id"] })).map((m) => m.user_id);
  emitTo(ids, "chat:receipt", { conversation_id: convId, user_id: userId, ...fields });
};
async function markDelivered(convId, userId, at) {
  const row = await db.chat_member.findOne({ where: { conversation_id: convId, user_id: userId } });
  if (!row || (row.last_delivered_at && new Date(row.last_delivered_at) >= new Date(at))) return;
  await row.update({ last_delivered_at: at });
  await emitReceipt(convId, userId, { delivered_at: at });
}
const peersOf = async (userId) => {
  const mine = await db.chat_member.findAll({ where: { user_id: userId }, attributes: ["conversation_id"] });
  if (!mine.length) return [];
  const all = await db.chat_member.findAll({ where: { conversation_id: mine.map((m) => m.conversation_id) }, attributes: ["user_id"] });
  return [...new Set(all.map((m) => m.user_id).filter((id) => id !== userId))];
};
exports.userOnline = async (user) => emitTo(await peersOf(user.id), "chat:presence", { user_id: user.id, online: true });
exports.userOffline = async (user) => emitTo(await peersOf(user.id), "chat:presence", { user_id: user.id, online: false, last_seen: new Date() });
// a device connected: tell it who is online, and mark everything waiting for this user as delivered
exports.onConnect = async (socket, user) => {
  const peers = await peersOf(user.id);
  socket.emit("chat:presence:init", { online: peers.filter(isOnline) });
  const mine = await db.chat_member.findAll({ where: { user_id: user.id } });
  for (const m of mine) {
    const last = await db.chat_message.findOne({ where: { conversation_id: m.conversation_id, sender_id: { [Op.ne]: user.id } }, order: [["createdAt", "DESC"]] });
    if (last) await markDelivered(m.conversation_id, user.id, last.createdAt);
  }
};

// GET /api/chat/contacts -> the people I may start a chat with
exports.contacts = async (req, res) => {
  try {
    const u = me(req);
    const q = String(req.query.q || "").trim().toLowerCase();
    let list;
    if (u.role === "ADMIN") {
      list = (await allPeopleOfSchool(u.school_id)).map((p) => ({ user_id: p.user_id, name: p.name, subtitle: p.role === "TEACHER" ? "Teacher" : p.children.length ? p.children.map((c) => (c.class_label ? `${c.name} (${c.class_label})` : c.name)).join(", ") : "Parent", classes: [...new Set(p.children.map((c) => c.class_label).filter(Boolean))] }));
    } else if (u.role === "TEACHER") {
      list = (await parentsVisibleToTeacher(u)).map((p) => ({ user_id: p.user_id, name: p.name, subtitle: p.children.length ? p.children.map((c) => (c.class_label ? `${c.name} (${c.class_label})` : c.name)).join(", ") : "No child linked", class_level_ids: [...new Set(p.children.map((c) => c.class_level_id).filter(Boolean))], classes: [...new Set(p.children.map((c) => c.class_label).filter(Boolean))] }));
    } else {
      list = await teachersVisibleToParent(u);
    }
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || String(p.subtitle || "").toLowerCase().includes(q));
    list.sort((a, b) => a.name.localeCompare(b.name));
    res.json({ contacts: list });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/chat/conversations
exports.list = async (req, res) => {
  try {
    const u = me(req);
    const mine = await db.chat_member.findAll({ where: { user_id: u.id } });
    const ids = mine.map((m) => m.conversation_id);
    res.json({ conversations: ids.length ? (await summaries(u.id, ids)).filter((x) => !x.hidden) : [] });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/chat/conversations/:id -> header: title and members
exports.get = async (req, res) => {
  try {
    const u = me(req);
    const { c } = await membership(req.params.id, u.id);
    const ms = await db.chat_member.findAll({ where: { conversation_id: c.id } });
    const people = await peopleOf(ms.map((m) => m.user_id));
    const [summary] = await summaries(u.id, [c.id]);
    res.json({ conversation: summary, members: ms.map((m) => ({ user_id: m.user_id, name: people[m.user_id] ? people[m.user_id].name : "Former member", role: people[m.user_id] ? roleName(people[m.user_id].role) : "", owner: m.role === "OWNER", delivered_at: m.last_delivered_at, read_at: m.last_read_at, online: isOnline(m.user_id) })).sort((a, b) => Number(b.owner) - Number(a.owner) || a.name.localeCompare(b.name)) });
  } catch (e) {
    sendError(res, e);
  }
};

const pushSummary = async (convId, userIds, event = "chat:update") => {
  for (const id of new Set(userIds)) {
    const [s] = await summaries(id, [convId]);
    if (s) emitTo([id], event, { conversation: s });
  }
};

// POST /api/chat/conversations/direct { user_id } -> open (or create) my one-to-one chat with that person
exports.direct = async (req, res) => {
  try {
    const u = me(req);
    const otherId = req.body && req.body.user_id;
    if (!isUuid(otherId) || otherId === u.id) throw fail(400, "Choose who to chat with", "BAD_USER");
    const other = await db.user.findOne({ where: { id: otherId, school_id: u.school_id } });
    if (!other || !["TEACHER", "PARENT"].includes(other.role) || (u.role !== "ADMIN" && other.role === u.role)) throw fail(403, "You cannot chat with this person", "NOT_ALLOWED");
    if (!(await canChat(u, other))) throw fail(403, "You cannot chat with this person", "NOT_ALLOWED");
    const key = [u.id, other.id].sort().join(":");
    let c = await db.chat_conversation.findOne({ where: { school_id: u.school_id, type: "DIRECT", direct_key: key } });
    let created = false;
    if (!c) {
      c = await db.chat_conversation.create({ school_id: u.school_id, type: "DIRECT", created_by: u.id, direct_key: key });
      await db.chat_member.bulkCreate([{ conversation_id: c.id, user_id: u.id, role: "OWNER" }, { conversation_id: c.id, user_id: other.id, role: "MEMBER" }]);
      created = true;
    }
    const [s] = await summaries(u.id, [c.id]);
    res.status(created ? 201 : 200).json({ conversation: s });
  } catch (e) {
    sendError(res, e);
  }
};

const cleanTitle = (v) => {
  const t = String(v || "").trim().replace(/\s+/g, " ");
  if (t.length < 2) throw fail(400, "Give the group a name (at least 2 letters)", "BAD_TITLE");
  if (t.length > 100) throw fail(400, "The group name is too long (at most 100)", "BAD_TITLE");
  return t;
};
const visibleParentIds = async (u, ids) => {
  const ok = new Set((u.role === "ADMIN" ? await allPeopleOfSchool(u.school_id) : await parentsVisibleToTeacher(u)).map((p) => p.user_id));
  const list = [...new Set((Array.isArray(ids) ? ids : []).map(String))];
  if (list.some((id) => !ok.has(id))) throw fail(403, "You can only add people you can see", "NOT_ALLOWED");
  return list;
};

// POST /api/chat/conversations/group { title, member_ids } (teachers)
exports.group = async (req, res) => {
  try {
    const u = me(req);
    if (!["TEACHER", "ADMIN"].includes(u.role)) throw fail(403, "Only a teacher or the admin can start a group", "FORBIDDEN_ROLE");
    const title = cleanTitle(req.body && req.body.title);
    const ids = await visibleParentIds(u, req.body && req.body.member_ids);
    if (!ids.length) throw fail(400, "Choose at least one parent", "NO_MEMBERS");
    if (ids.length > 200) throw fail(400, "A group can have at most 200 parents", "TOO_MANY");
    const c = await db.chat_conversation.create({ school_id: u.school_id, type: "GROUP", title, created_by: u.id });
    await db.chat_member.bulkCreate([{ conversation_id: c.id, user_id: u.id, role: "OWNER" }, ...ids.map((id) => ({ conversation_id: c.id, user_id: id, role: "MEMBER" }))]);
    await pushSummary(c.id, ids);
    const [s] = await summaries(u.id, [c.id]);
    res.status(201).json({ conversation: s });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/chat/conversations/:id/members { user_ids } (group owner)
exports.addMembers = async (req, res) => {
  try {
    const u = me(req);
    const { m, c } = await membership(req.params.id, u.id);
    if (c.type !== "GROUP" || m.role !== "OWNER") throw fail(403, "Only the group owner can add people", "NOT_ALLOWED");
    const ids = await visibleParentIds(u, req.body && req.body.user_ids);
    const have = new Set((await db.chat_member.findAll({ where: { conversation_id: c.id } })).map((x) => x.user_id));
    const fresh = ids.filter((id) => !have.has(id));
    if (have.size + fresh.length > 201) throw fail(400, "A group can have at most 200 parents", "TOO_MANY");
    if (fresh.length) await db.chat_member.bulkCreate(fresh.map((id) => ({ conversation_id: c.id, user_id: id, role: "MEMBER" })));
    await pushSummary(c.id, [...have, ...fresh]);
    res.json({ added: fresh.length });
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/chat/conversations/:id/members/:userId (the owner removes a parent; anyone may leave a group)
exports.removeMember = async (req, res) => {
  try {
    const u = me(req);
    const { m, c } = await membership(req.params.id, u.id);
    if (c.type !== "GROUP") throw fail(400, "You cannot leave a one-to-one chat", "NOT_ALLOWED");
    const target = req.params.userId;
    if (target !== u.id && m.role !== "OWNER") throw fail(403, "Only the group owner can remove people", "NOT_ALLOWED");
    if (target === u.id && m.role === "OWNER") throw fail(400, "The owner cannot leave. Delete the group instead.", "OWNER_CANNOT_LEAVE");
    const row = await db.chat_member.findOne({ where: { conversation_id: c.id, user_id: target } });
    if (!row) throw fail(404, "Not a member", "NOT_FOUND");
    const rest = (await db.chat_member.findAll({ where: { conversation_id: c.id } })).map((x) => x.user_id);
    await row.destroy();
    emitTo([target], "chat:removed", { conversation_id: c.id });
    await pushSummary(c.id, rest.filter((id) => id !== target));
    res.json({ message: "Removed" });
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/chat/conversations/:id (the owner deletes a group with its messages)
exports.removeGroup = async (req, res) => {
  try {
    const u = me(req);
    const { m, c } = await membership(req.params.id, u.id);
    if (c.type !== "GROUP" || m.role !== "OWNER") throw fail(403, "Only the group owner can delete the group", "NOT_ALLOWED");
    const ids = (await db.chat_member.findAll({ where: { conversation_id: c.id } })).map((x) => x.user_id);
    const withFiles = await db.chat_message.findAll({ where: { conversation_id: c.id, file_key: { [Op.ne]: null } }, attributes: ["file_key"] });
    for (const f of withFiles) await files.remove(f.file_key);
    await db.chat_message_hide.destroy({ where: { conversation_id: c.id } });
    await db.chat_message.destroy({ where: { conversation_id: c.id } });
    await db.chat_member.destroy({ where: { conversation_id: c.id } });
    await c.destroy();
    emitTo(ids, "chat:removed", { conversation_id: c.id });
    res.json({ message: "Group deleted" });
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/chat/conversations/:id -> "delete chat".
//  one-to-one chat: deleted for me only (the other person keeps theirs; it comes back only when a new message arrives)
//  group owner: the group is deleted for everybody;  any other member: leaves the group
exports.remove = async (req, res) => {
  try {
    const u = me(req);
    const { m, c } = await membership(req.params.id, u.id);
    if (c.type === "GROUP") {
      if (m.role === "OWNER") return exports.removeGroup(req, res);
      await db.chat_member.destroy({ where: { conversation_id: c.id, user_id: u.id } });
      emitTo([u.id], "chat:removed", { conversation_id: c.id });
      const rest = (await db.chat_member.findAll({ where: { conversation_id: c.id } })).map((x) => x.user_id);
      for (const id of rest) { const [s] = await summaries(id, [c.id]); if (s) emitTo([id], "chat:update", { conversation: s }); }
      return res.json({ message: "You left the group" });
    }
    const now = new Date();
    await db.chat_member.update({ cleared_at: now, last_read_at: now }, { where: { conversation_id: c.id, user_id: u.id } });
    emitTo([u.id], "chat:removed", { conversation_id: c.id });
    res.json({ message: "Chat deleted" });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/chat/conversations/:id/messages?before=<iso>&limit=50 -> oldest first
exports.messages = async (req, res) => {
  try {
    const u = me(req);
    const { m: mem, c } = await membership(req.params.id, u.id);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 50, 1), 100);
    const where = { conversation_id: c.id };
    const range = {};
    if (mem && mem.cleared_at) range[Op.gt] = mem.cleared_at; // messages I deleted stay hidden
    if (req.query.before && !Number.isNaN(Date.parse(req.query.before))) range[Op.lt] = new Date(req.query.before);
    if (Reflect.ownKeys(range).length) where.createdAt = range;
    const hid = await hiddenIds(c.id, u.id);
    if (hid.length) where.id = { [Op.notIn]: hid };
    const rows = await db.chat_message.findAll({ where, order: [["createdAt", "DESC"]], limit: limit + 1 });
    const page = rows.slice(0, limit).reverse();
    const parents = await replyParents(page);
    const names = await peopleOf([...new Set([...page.flatMap((m) => [m.sender_id, ...mentionIds(m)]), ...parents.map((p) => p.sender_id)])]);
    const replies = Object.fromEntries(parents.map((p) => [p.id, replyView(p, names)]));
    res.json({ messages: page.map((m) => messageView(m, names, replies)), has_more: rows.length > limit });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/chat/conversations/:id/messages  { body } or multipart: body (caption) + file
exports.send = async (req, res) => {
  let storedKey = null;
  try {
    const u = me(req);
    const { c } = await membership(req.params.id, u.id);
    const body = String((req.body && req.body.body) ?? "").replace(/\r\n/g, "\n").trim();
    const info = req.file ? files.check(req.file) : null;
    if (!body && !info) throw fail(400, "Write a message first", "EMPTY");
    if (body.length > MAX_BODY) throw fail(400, `The message is too long (at most ${MAX_BODY} characters)`, "TOO_LONG");
    const ms = await db.chat_member.findAll({ where: { conversation_id: c.id } });
    if (c.type === "DIRECT") {
      // the rule is checked again on every message: if the teacher can no longer see this parent, the chat is read-only
      const otherId = (ms.find((m) => m.user_id !== u.id) || {}).user_id;
      const other = otherId && (await db.user.findOne({ where: { id: otherId, school_id: u.school_id } }));
      if (!other || !(await canChat(u, other))) throw fail(403, "You can no longer message this person", "NOT_ALLOWED");
    }
    // @mentions: only members of this group, never yourself, and the "@name" must really be in the text
    let tagged = [];
    if (c.type === "GROUP") {
      let raw = req.body && req.body.mentions;
      if (typeof raw === "string") { try { raw = JSON.parse(raw); } catch { raw = []; } }
      const want = [...new Set((Array.isArray(raw) ? raw : []).map(String))].filter((id) => id !== u.id && ms.some((m) => m.user_id === id)).slice(0, 30);
      const who = await peopleOf(want);
      tagged = want.filter((id) => who[id] && body.includes("@" + who[id].name));
    }
    // replying: the message must be in this same conversation
    let replyTo = null;
    const replyId = req.body && req.body.reply_to_id ? String(req.body.reply_to_id) : "";
    if (replyId) {
      replyTo = isUuid(replyId) ? await db.chat_message.findOne({ where: { id: replyId, conversation_id: c.id } }) : null;
      if (!replyTo) throw fail(400, "The message you are replying to was not found", "BAD_REPLY");
    }
    if (info) storedKey = await files.save(u.school_id, info, req.file.buffer);
    const msg = await db.chat_message.create({
      conversation_id: c.id, sender_id: u.id, body, ...(replyTo ? { reply_to_id: replyTo.id } : {}), ...(tagged.length ? { mentions: JSON.stringify(tagged) } : {}),
      ...(info ? { file_name: info.name, file_mime: info.mime, file_size: info.size, file_key: storedKey } : {}),
    });
    await c.update({ last_message_at: msg.createdAt });
    await db.chat_member.update({ last_read_at: msg.createdAt }, { where: { conversation_id: c.id, user_id: u.id } });
    const names = await peopleOf([u.id, ...tagged, ...(replyTo ? [replyTo.sender_id] : [])]);
    const view = messageView(msg, names, replyTo ? { [replyTo.id]: replyView(replyTo, names) } : {});
    for (const m of ms) {
      const [s] = await summaries(m.user_id, [c.id]);
      emitTo([m.user_id], "chat:message", { message: view, conversation: s });
    }
    // recipients who are online right now have it delivered at once (the others when they connect)
    for (const m of ms) {
      if (m.user_id !== u.id && isOnline(m.user_id)) await markDelivered(c.id, m.user_id, msg.createdAt);
    }
    // phone notification for everybody else (the app stays quiet while it is open)
    const convTitle = c.type === "GROUP" ? c.title || "Group" : null;
    const sender = (names[u.id] && names[u.id].name) || "New message";
    push.sendToUsers(ms.map((m) => m.user_id).filter((id) => id !== u.id), {
      title: convTitle ? `${convTitle}` : sender,
      body: (convTitle ? `${sender}: ` : "") + (body ? body.slice(0, 140) : info && info.mime.startsWith("image/") ? "Sent a photo" : info && info.mime.startsWith("video/") ? "Sent a video" : "Sent a file"),
      data: { conversation_id: c.id },
    });
    res.status(201).json({ message: view });
  } catch (e) {
    if (storedKey) await files.remove(storedKey);
    sendError(res, e);
  }
};

// GET /api/chat/messages/:id/file[?download=1]  (only members of the conversation)
exports.file = async (req, res) => {
  try {
    const u = me(req);
    if (!isUuid(req.params.id)) throw fail(404, "File not found", "NOT_FOUND");
    const msg = await db.chat_message.findByPk(req.params.id);
    if (!msg || !msg.file_key) throw fail(404, "File not found", "NOT_FOUND");
    await membership(msg.conversation_id, u.id);
    if (msg.deleted_at) throw fail(404, "File not found", "NOT_FOUND");
    if (await db.chat_message_hide.findOne({ where: { message_id: msg.id, user_id: u.id } })) throw fail(404, "File not found", "NOT_FOUND");
    const full = files.resolve(msg.file_key);
    if (!full || !require("fs").existsSync(full)) throw fail(404, "The file is no longer available", "GONE");
    const inline = (String(msg.file_mime).startsWith("image/") || String(msg.file_mime).startsWith("video/")) && !req.query.download;
    const fs = require("fs");
    const total = fs.statSync(full).size;
    // video players ask for pieces ("Range"): answer 206 so they can play and skip around
    let start = 0, end = total - 1, status = 200;
    const rg = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
    if (rg && (rg[1] || rg[2])) {
      if (rg[1]) { start = parseInt(rg[1], 10); if (rg[2]) end = Math.min(parseInt(rg[2], 10), total - 1); }
      else { start = Math.max(total - parseInt(rg[2], 10), 0); }
      if (start > end || start >= total) { res.set("Content-Range", `bytes */${total}`); return res.status(416).end(); }
      status = 206;
    }
    res.set({
      "Accept-Ranges": "bytes",
      "Content-Length": String(end - start + 1),
      ...(status === 206 ? { "Content-Range": `bytes ${start}-${end}/${total}` } : {}),
      "Content-Type": msg.file_mime,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "private, max-age=3600",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(msg.file_name || "file")}`,
    });
    res.status(status);
    fs.createReadStream(full, { start, end }).pipe(res);
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/chat/messages/:id?scope=me|all
//  me:  hides it from my view only
//  all: only the person who sent it; the text and any file are erased and everybody sees "This message was deleted"
exports.removeMessage = async (req, res) => {
  try {
    const u = me(req);
    if (!isUuid(req.params.id)) throw fail(404, "Message not found", "NOT_FOUND");
    const msg = await db.chat_message.findByPk(req.params.id);
    if (!msg) throw fail(404, "Message not found", "NOT_FOUND");
    const { c } = await membership(msg.conversation_id, u.id);
    const scope = req.query.scope === "all" ? "all" : "me";
    if (scope === "me") {
      await db.chat_message_hide.findOrCreate({ where: { message_id: msg.id, user_id: u.id }, defaults: { conversation_id: c.id } });
      await pushSummary(c.id, [u.id]);
      return res.json({ message: "Deleted for you", id: msg.id, scope });
    }
    if (msg.sender_id !== u.id) throw fail(403, "You can only delete your own messages for everyone", "NOT_ALLOWED");
    if (!msg.deleted_at) {
      if (msg.file_key) await files.remove(msg.file_key);
      await msg.update({ body: "", mentions: null, file_name: null, file_mime: null, file_size: null, file_key: null, deleted_at: new Date() });
    }
    const ids = await exports.memberIds(c.id, u.id);
    const names = await peopleOf([u.id]);
    const view = messageView(msg, names);
    emitTo(ids, "chat:deleted", { message: view, conversation_id: c.id });
    await pushSummary(c.id, ids);
    res.json({ message: "Deleted for everyone", id: msg.id, scope, view });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/chat/conversations/:id/read
exports.read = async (req, res) => {
  try {
    const u = me(req);
    const { c } = await membership(req.params.id, u.id);
    const now = new Date();
    await db.chat_member.update({ last_read_at: now, last_delivered_at: now }, { where: { conversation_id: c.id, user_id: u.id } });
    emitTo([u.id], "chat:read", { conversation_id: c.id });
    await emitReceipt(c.id, u.id, { read_at: now, delivered_at: now });
    res.json({ message: "Read" });
  } catch (e) {
    sendError(res, e);
  }
};

// who is in a conversation (the socket layer uses this for "typing")
exports.memberIds = async (convId, userId) => {
  if (!isUuid(convId)) return [];
  const mine = await db.chat_member.findOne({ where: { conversation_id: convId, user_id: userId } });
  if (!mine) return [];
  return (await db.chat_member.findAll({ where: { conversation_id: convId } })).map((m) => m.user_id);
};

// POST /api/chat/push-token { token, platform }: this phone wants notifications. DELETE removes it (sign out).
exports.savePushToken = async (req, res) => {
  try {
    const u = me(req);
    const token = String((req.body && req.body.token) || "");
    if (!push.isExpoToken(token)) throw fail(400, "Not a valid push token", "BAD_TOKEN");
    const platform = String((req.body && req.body.platform) || "").slice(0, 20) || null;
    const row = await db.push_token.findOne({ where: { token } });
    if (row) await row.update({ user_id: u.id, platform });
    else await db.push_token.create({ user_id: u.id, token, platform });
    res.json({ ok: true });
  } catch (e) {
    sendError(res, e);
  }
};
exports.removePushToken = async (req, res) => {
  try {
    const u = me(req);
    const token = String((req.body && req.body.token) || req.query.token || "");
    if (token) await db.push_token.destroy({ where: { token, user_id: u.id } });
    res.json({ ok: true });
  } catch (e) {
    sendError(res, e);
  }
};
