// Attendance. Teachers sign in/out of the school day only from inside the school's radius.
// Admin and academic teachers build the class timetable; the teacher allocated to a subject
// marks the students of that lesson; parents read their own child's record.
const { Op } = require("sequelize");
const db = require("../../models");
const { loadAccess } = require("../../utils/teacherAccess");
const { classLabel } = require("../../utils/subjectGroups");
const { distanceM, validPoint, today, weekdayOf } = require("../../utils/geo");

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) && !Number.isNaN(Date.parse(v));
const isTime = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || ""));
const STATUSES = ["PRESENT", "ABSENT", "LATE", "EXCUSED"];
const fullName = (u) => [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ");
const schoolOf = (req) => { const id = req.user && req.user.school_id; if (!id) throw fail(403, "Only school users can use attendance", "FORBIDDEN_ROLE"); return id; };
const num = (v) => (v === "" || v === null || v === undefined ? NaN : Number(v));

// ---------- school location ----------
exports.getGeo = async (req, res) => {
  try {
    const g = await db.att_geo.findOne({ where: { school_id: schoolOf(req) } });
    res.json({ geo: g ? { lat: g.lat, lng: g.lng, radius_m: g.radius_m } : null });
  } catch (e) { sendError(res, e); }
};
exports.setGeo = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    if (req.user.role !== "ADMIN") throw fail(403, "Only the school admin can set the school location", "FORBIDDEN_ROLE");
    const lat = num(req.body.lat), lng = num(req.body.lng), radius = Math.round(num(req.body.radius_m ?? 150));
    if (!validPoint(lat, lng)) throw fail(400, "Choose a valid location", "BAD_LOCATION");
    if (!(radius >= 30 && radius <= 2000)) throw fail(400, "The radius must be between 30 and 2000 metres", "BAD_RADIUS");
    const g = await db.att_geo.findOne({ where: { school_id } });
    if (g) await g.update({ lat, lng, radius_m: radius }); else await db.att_geo.create({ school_id, lat, lng, radius_m: radius });
    res.json({ geo: { lat, lng, radius_m: radius } });
  } catch (e) { sendError(res, e); }
};

// ---------- teacher sign in / out ----------
const dayView = (r) => r && ({ day: r.day, in_at: r.in_at, out_at: r.out_at, in_distance_m: r.in_distance_m, out_distance_m: r.out_distance_m });
const onlyTeacher = (req) => { if (req.user.role !== "TEACHER") throw fail(403, "Only teachers sign in", "FORBIDDEN_ROLE"); };

exports.myToday = async (req, res) => {
  try {
    const school_id = schoolOf(req); onlyTeacher(req);
    const [g, r, d] = await Promise.all([db.att_geo.findOne({ where: { school_id } }), db.att_teacher_day.findOne({ where: { user_id: req.user.id, day: today() } }), db.att_device.findOne({ where: { user_id: req.user.id } })]);
    res.json({ day: today(), geo_set: !!g, radius_m: g ? g.radius_m : null, record: dayView(r) || null, device: d ? { registered: true, name: d.device_name, same: String(req.query.device_id || "") === d.device_id } : { registered: false } });
  } catch (e) { sendError(res, e); }
};
// A teacher signs in only from the phone registered to them. The first phone they use is
// registered (trust on first use); a phone already registered to someone else is refused.
// The admin can reset a teacher's phone when they get a new one.
const checkDevice = async (req, school_id) => {
  const device_id = String((req.body && req.body.device_id) || "").trim();
  if (!/^[A-Za-z0-9-]{16,80}$/.test(device_id)) throw fail(400, "Update the app to the latest version to sign in.", "NO_DEVICE");
  const mine = await db.att_device.findOne({ where: { user_id: req.user.id } });
  if (mine) {
    if (mine.device_id !== device_id) throw fail(403, "This account is registered to another phone. Ask the school admin to reset your phone.", "WRONG_DEVICE");
    return mine;
  }
  const taken = await db.att_device.findOne({ where: { school_id, device_id } });
  if (taken) throw fail(403, "This phone is already registered to another teacher.", "DEVICE_IN_USE");
  return db.att_device.create({ school_id, user_id: req.user.id, device_id, device_name: String(req.body.device_name || "").slice(0, 100) || null, platform: String(req.body.platform || "").slice(0, 20) || null });
};
exports.devices = async (req, res) => {
  try {
    const school_id = schoolOf(req); const a = await loadAccess(req);
    if (!(a.admin || a.staff)) throw fail(403, "You cannot see teacher phones", "FORBIDDEN_ROLE");
    const teachers = await db.user.findAll({ where: { school_id, role: "TEACHER", status: true }, attributes: ["id", "first_name", "middle_name", "last_name"] });
    const ds = await db.att_device.findAll({ where: { school_id } });
    const by = Object.fromEntries(ds.map((d) => [d.user_id, d]));
    res.json({ teachers: teachers.map((u) => ({ user_id: u.id, name: fullName(u), registered: !!by[u.id], device_name: by[u.id] ? by[u.id].device_name : null, platform: by[u.id] ? by[u.id].platform : null, since: by[u.id] ? by[u.id].createdAt : null })).sort((x, y) => x.name.localeCompare(y.name)) });
  } catch (e) { sendError(res, e); }
};
exports.resetDevice = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    if (req.user.role !== "ADMIN") throw fail(403, "Only the school admin can reset a teacher's phone", "FORBIDDEN_ROLE");
    await db.att_device.destroy({ where: { school_id, user_id: req.params.userId } });
    res.json({ ok: true });
  } catch (e) { sendError(res, e); }
};

const mark = (kind) => async (req, res) => {
  try {
    const school_id = schoolOf(req); onlyTeacher(req);
    const g = await db.att_geo.findOne({ where: { school_id } });
    if (!g) throw fail(409, "The school location has not been set yet. Ask the school admin.", "NO_GEO");
    const lat = num(req.body.lat), lng = num(req.body.lng);
    if (!validPoint(lat, lng)) throw fail(400, "Could not read your location", "BAD_LOCATION");
    const acc = num(req.body.accuracy);
    if (Number.isFinite(acc) && acc > 200) throw fail(400, "Your location is not accurate enough yet. Go outside or wait a moment and try again.", "LOW_ACCURACY");
    const dist = distanceM({ lat, lng }, { lat: g.lat, lng: g.lng });
    if (dist > g.radius_m) throw fail(403, `You are ${dist} m from the school. Move within ${g.radius_m} m to sign ${kind === "in" ? "in" : "out"}.`, "OUT_OF_RANGE");
    await checkDevice(req, school_id);
    const day = today();
    let r = await db.att_teacher_day.findOne({ where: { user_id: req.user.id, day } });
    const now = new Date();
    if (kind === "in") {
      if (r && r.in_at) return res.json({ record: dayView(r), already: true });
      if (r) await r.update({ in_at: now, in_lat: lat, in_lng: lng, in_distance_m: dist });
      else r = await db.att_teacher_day.create({ school_id, user_id: req.user.id, day, in_at: now, in_lat: lat, in_lng: lng, in_distance_m: dist });
    } else {
      if (!r || !r.in_at) throw fail(409, "Sign in first", "NOT_SIGNED_IN");
      if (r.out_at) return res.json({ record: dayView(r), already: true });
      await r.update({ out_at: now, out_lat: lat, out_lng: lng, out_distance_m: dist });
    }
    r = await db.att_teacher_day.findOne({ where: { user_id: req.user.id, day } });
    res.json({ record: dayView(r) });
  } catch (e) { sendError(res, e); }
};
exports.checkIn = mark("in");
exports.checkOut = mark("out");

// who was on site (school staff views)
exports.teachersOnDay = async (req, res) => {
  try {
    const school_id = schoolOf(req); const a = await loadAccess(req);
    if (!(a.admin || a.staff)) throw fail(403, "You cannot see teacher attendance", "FORBIDDEN_ROLE");
    const day = isDay(req.query.date) ? req.query.date : today();
    const teachers = await db.user.findAll({ where: { school_id, role: "TEACHER", status: true }, attributes: ["id", "first_name", "middle_name", "last_name"] });
    const rows = await db.att_teacher_day.findAll({ where: { school_id, day } });
    const by = Object.fromEntries(rows.map((r) => [r.user_id, r]));
    res.json({ day, teachers: teachers.map((u) => ({ user_id: u.id, name: fullName(u), ...(dayView(by[u.id]) || { in_at: null, out_at: null }) })).sort((x, y) => x.name.localeCompare(y.name)) });
  } catch (e) { sendError(res, e); }
};

// ---------- timetable ----------
const canEditTimetable = (a) => a.admin || a.academic;
const classInfo = async (school_id, class_level_id, sub_class_level_id) => {
  const c = await db.class_level.findOne({ where: { id: class_level_id, school_id } });
  if (!c) throw fail(404, "Class not found", "NOT_FOUND");
  let sub = null;
  if (sub_class_level_id) { sub = await db.sub_class_level.findOne({ where: { id: sub_class_level_id, class_level_id } }); if (!sub) throw fail(404, "Sub-class not found", "NOT_FOUND"); }
  return { c, sub };
};
// who teaches this subject in this class: the sub-class teacher first, else the whole-class teacher
const teacherFor = (allocs, subject_id, class_level_id, sub_class_level_id) => {
  const mine = allocs.filter((x) => x.subject_id === subject_id && x.class_level_id === class_level_id);
  return (sub_class_level_id && mine.find((x) => x.sub_class_level_id === sub_class_level_id)) || mine.find((x) => !x.sub_class_level_id) || null;
};
const slotViews = async (school_id, slots) => {
  if (!slots.length) return [];
  const [subjects, classes, subs, allocs] = await Promise.all([
    db.subject.findAll({ where: { id: [...new Set(slots.map((s) => s.subject_id))] } }),
    db.class_level.findAll({ where: { id: [...new Set(slots.map((s) => s.class_level_id))] } }),
    db.sub_class_level.findAll({ where: { class_level_id: [...new Set(slots.map((s) => s.class_level_id))] } }),
    db.subject_class_level.findAll({ where: { class_level_id: [...new Set(slots.map((s) => s.class_level_id))] } }),
  ]);
  const tIds = [...new Set(allocs.map((x) => x.teacher_id))];
  const teachers = tIds.length ? await db.teacher.findAll({ where: { id: tIds }, include: [{ model: db.user, attributes: ["id", "first_name", "middle_name", "last_name"] }] }) : [];
  const tName = Object.fromEntries(teachers.map((t) => [t.id, t.reg_user || t.user ? fullName(t.reg_user || t.user) : ""]));
  const sBy = Object.fromEntries(subjects.map((x) => [x.id, x])), cBy = Object.fromEntries(classes.map((x) => [x.id, x])), subBy = Object.fromEntries(subs.map((x) => [x.id, x]));
  return slots.map((s) => {
    const al = teacherFor(allocs, s.subject_id, s.class_level_id, s.sub_class_level_id);
    return {
      id: s.id, class_level_id: s.class_level_id, sub_class_level_id: s.sub_class_level_id, weekday: s.weekday, start_time: s.start_time, end_time: s.end_time,
      subject_id: s.subject_id, subject: sBy[s.subject_id] ? sBy[s.subject_id].subject_name : "Subject",
      class_label: cBy[s.class_level_id] ? classLabel(cBy[s.class_level_id]) : "", sub_class: s.sub_class_level_id && subBy[s.sub_class_level_id] ? subBy[s.sub_class_level_id].name : null,
      teacher_id: al ? al.teacher_id : null, teacher: al ? tName[al.teacher_id] || null : null,
    };
  });
};
const byTime = (a, b) => a.weekday - b.weekday || a.start_time.localeCompare(b.start_time);
const overlap = (a, b) => a.start_time < b.end_time && b.start_time < a.end_time;

exports.listTimetable = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    const { class_level_id, sub_class_level_id } = req.query;
    if (!class_level_id) throw fail(400, "Choose a class", "BAD_CLASS");
    const { c } = await classInfo(school_id, class_level_id, sub_class_level_id || null);
    // a sub-class sees lessons for the whole class and for its own stream
    const where = { school_id, class_level_id: c.id, ...(sub_class_level_id ? { sub_class_level_id: { [Op.or]: [null, sub_class_level_id] } } : {}) };
    const slots = await db.tt_slot.findAll({ where });
    res.json({ can_edit: canEditTimetable(await loadAccess(req)), slots: (await slotViews(school_id, slots)).sort(byTime) });
  } catch (e) { sendError(res, e); }
};

const cleanSlot = async (req, school_id, b, existingId) => {
  const a = await loadAccess(req);
  if (!canEditTimetable(a)) throw fail(403, "Only the admin and the academic teacher can change the timetable", "FORBIDDEN_ROLE");
  const weekday = Number(b.weekday);
  if (!(weekday >= 1 && weekday <= 7)) throw fail(400, "Choose a day of the week", "BAD_DAY");
  if (!isTime(b.start_time) || !isTime(b.end_time)) throw fail(400, "Times must look like 08:00", "BAD_TIME");
  if (b.end_time <= b.start_time) throw fail(400, "The lesson must end after it starts", "BAD_TIME");
  const sub_class_level_id = b.sub_class_level_id || null;
  const { c } = await classInfo(school_id, b.class_level_id, sub_class_level_id);
  const offered = await db.class_subject.findOne({ where: { subject_id: b.subject_id, class_level_id: c.id } });
  if (!offered) throw fail(400, "This class does not take that subject", "SUBJECT_NOT_OFFERED");
  const row = { school_id, class_level_id: c.id, sub_class_level_id, weekday, start_time: b.start_time, end_time: b.end_time, subject_id: b.subject_id };
  // no two lessons at the same time for one class (a whole-class lesson blocks its streams)
  const same = (await db.tt_slot.findAll({ where: { school_id, class_level_id: c.id, weekday } })).filter((x) => x.id !== existingId && (!x.sub_class_level_id || !sub_class_level_id || x.sub_class_level_id === sub_class_level_id));
  if (same.some((x) => overlap(x, row))) throw fail(409, "This class already has a lesson at that time", "CLASS_BUSY");
  // a teacher cannot be in two places at once
  const allocs = await db.subject_class_level.findAll({ where: { class_level_id: c.id } });
  const al = teacherFor(allocs, b.subject_id, c.id, sub_class_level_id);
  if (al) {
    const theirs = await db.subject_class_level.findAll({ where: { teacher_id: al.teacher_id } });
    const others = (await db.tt_slot.findAll({ where: { school_id, weekday } })).filter((x) => x.id !== existingId && x.class_level_id !== c.id);
    for (const o of others) {
      if (!overlap(o, row)) continue;
      if (theirs.some((t) => t.subject_id === o.subject_id && t.class_level_id === o.class_level_id && (!t.sub_class_level_id || !o.sub_class_level_id || t.sub_class_level_id === o.sub_class_level_id))) throw fail(409, "That teacher already has a lesson in another class at that time", "TEACHER_BUSY");
    }
  }
  return row;
};
exports.createSlot = async (req, res) => {
  try { const school_id = schoolOf(req); const row = await cleanSlot(req, school_id, req.body || {}); const s = await db.tt_slot.create(row); res.status(201).json({ slot: (await slotViews(school_id, [s]))[0] }); } catch (e) { sendError(res, e); }
};
exports.updateSlot = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    const s = await db.tt_slot.findOne({ where: { id: req.params.id, school_id } });
    if (!s) throw fail(404, "Lesson not found", "NOT_FOUND");
    const row = await cleanSlot(req, school_id, { ...s.toJSON(), ...(req.body || {}), class_level_id: s.class_level_id }, s.id);
    await s.update(row);
    res.json({ slot: (await slotViews(school_id, [s]))[0] });
  } catch (e) { sendError(res, e); }
};
exports.removeSlot = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    if (!canEditTimetable(await loadAccess(req))) throw fail(403, "Only the admin and the academic teacher can change the timetable", "FORBIDDEN_ROLE");
    const s = await db.tt_slot.findOne({ where: { id: req.params.id, school_id } });
    if (!s) throw fail(404, "Lesson not found", "NOT_FOUND");
    await db.att_student.destroy({ where: { slot_id: s.id } });
    await s.destroy();
    res.json({ ok: true });
  } catch (e) { sendError(res, e); }
};

// ---------- my lessons ----------
const myAllocs = async (a) => (a.teacher_id ? db.subject_class_level.findAll({ where: { teacher_id: a.teacher_id } }) : []);
const taughtBy = (allocs, s) => allocs.some((x) => x.subject_id === s.subject_id && x.class_level_id === s.class_level_id && (!x.sub_class_level_id || !s.sub_class_level_id || x.sub_class_level_id === s.sub_class_level_id));

exports.myLessons = async (req, res) => {
  try {
    const school_id = schoolOf(req); onlyTeacher(req);
    const a = await loadAccess(req);
    const day = isDay(req.query.date) ? req.query.date : today();
    const allocs = await myAllocs(a);
    const slots = (await db.tt_slot.findAll({ where: { school_id, weekday: weekdayOf(day) } })).filter((s) => taughtBy(allocs, s));
    const views = (await slotViews(school_id, slots)).sort(byTime);
    const marked = await db.att_student.findAll({ where: { school_id, day, slot_id: slots.map((s) => s.id) }, attributes: ["slot_id", "status"] });
    const cnt = {};
    marked.forEach((m) => { (cnt[m.slot_id] ||= { marked: 0, absent: 0 }).marked++; if (m.status === "ABSENT") cnt[m.slot_id].absent++; });
    res.json({ day, today: today(), lessons: views.map((v) => ({ ...v, marked: (cnt[v.id] || {}).marked || 0, absent: (cnt[v.id] || {}).absent || 0 })) });
  } catch (e) { sendError(res, e); }
};

// ---------- student attendance ----------
const rosterOf = async (school_id, s) => {
  const where = { status: "CURRENT", class_level_id: s.class_level_id, ...(s.sub_class_level_id ? { sub_class_level_id: s.sub_class_level_id } : {}) };
  const hist = await db.student_class_history.findAll({ where });
  if (!hist.length) return [];
  const students = await db.student.findAll({ where: { id: hist.map((h) => h.student_id), school_id }, include: [{ model: db.user, required: true, attributes: ["id", "first_name", "middle_name", "last_name", "gender"] }] });
  return students.map((st) => { const u = st.reg_user || st.user; return { student_id: st.id, name: fullName(u), admission_no: st.admission_no || "", gender: u.gender }; }).sort((x, y) => x.name.localeCompare(y.name));
};
const lessonAccess = async (req, slot) => {
  const a = await loadAccess(req);
  if (a.admin) return { a, mark: true };
  if (a.role !== "TEACHER") throw fail(403, "You cannot use attendance", "FORBIDDEN_ROLE");
  const taught = taughtBy(await myAllocs(a), slot);
  const classTeacher = (a.class_teacher_of || []).some((c) => c.class_level_id === slot.class_level_id && (!c.sub_class_level_id || !slot.sub_class_level_id || c.sub_class_level_id === slot.sub_class_level_id));
  if (taught || classTeacher) return { a, mark: true };
  if (a.staff) return { a, mark: false };
  throw fail(403, "This is not your lesson", "NOT_YOUR_LESSON");
};
exports.lessonStudents = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    const slot = await db.tt_slot.findOne({ where: { id: req.params.id, school_id } });
    if (!slot) throw fail(404, "Lesson not found", "NOT_FOUND");
    const { mark: canMark } = await lessonAccess(req, slot);
    const day = isDay(req.query.date) ? req.query.date : today();
    const [view] = await slotViews(school_id, [slot]);
    const roster = await rosterOf(school_id, slot);
    const rec = await db.att_student.findAll({ where: { slot_id: slot.id, day } });
    const by = Object.fromEntries(rec.map((r) => [r.student_id, r]));
    const isAdmin = req.user.role === "ADMIN";
    res.json({
      day, lesson: view, weekday_ok: weekdayOf(day) === slot.weekday,
      can_mark: canMark && weekdayOf(day) === slot.weekday && (isAdmin ? day <= today() : day === today()),
      students: roster.map((s) => ({ ...s, status: by[s.student_id] ? by[s.student_id].status : null, note: by[s.student_id] ? by[s.student_id].note : null })),
    });
  } catch (e) { sendError(res, e); }
};
exports.markStudents = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    const slot = await db.tt_slot.findOne({ where: { id: req.params.id, school_id } });
    if (!slot) throw fail(404, "Lesson not found", "NOT_FOUND");
    const { mark: canMark } = await lessonAccess(req, slot);
    if (!canMark) throw fail(403, "You can look at this lesson but not mark it", "FORBIDDEN_ROLE");
    const day = req.body.date || today();
    if (!isDay(day)) throw fail(400, "Choose a valid date", "BAD_DATE");
    if (weekdayOf(day) !== slot.weekday) throw fail(400, "That date is not a day this lesson is held", "BAD_DATE");
    if (day > today()) throw fail(400, "You cannot mark attendance for a future day", "FUTURE_DAY");
    if (req.user.role !== "ADMIN" && day !== today()) throw fail(403, "Teachers can only mark today's lessons. Ask the admin to correct an earlier day.", "PAST_DAY");
    const entries = Array.isArray(req.body.entries) ? req.body.entries : [];
    if (!entries.length) throw fail(400, "Nothing to save", "EMPTY");
    const roster = new Set((await rosterOf(school_id, slot)).map((s) => s.student_id));
    let saved = 0;
    for (const e of entries) {
      if (!roster.has(e.student_id)) throw fail(400, "A student is not in this class", "NOT_IN_CLASS");
      if (!STATUSES.includes(e.status)) throw fail(400, "Unknown attendance status", "BAD_STATUS");
      const note = e.note ? String(e.note).slice(0, 200) : null;
      const r = await db.att_student.findOne({ where: { slot_id: slot.id, student_id: e.student_id, day } });
      if (r) await r.update({ status: e.status, note, marked_by: req.user.id });
      else await db.att_student.create({ school_id, slot_id: slot.id, student_id: e.student_id, day, status: e.status, note, marked_by: req.user.id });
      saved++;
    }
    res.json({ saved });
  } catch (e) { sendError(res, e); }
};

// one student's record (a parent sees only their own child)
exports.studentRecord = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    const st = await db.student.findOne({ where: { id: req.params.id, school_id }, include: [{ model: db.user, required: true, attributes: ["first_name", "middle_name", "last_name"] }] });
    if (!st) throw fail(404, "Student not found", "NOT_FOUND");
    if (req.user.role === "PARENT") {
      const p = await db.parent.findOne({ where: { user_id: req.user.id } });
      if (!p || st.parent_id !== p.id) throw fail(404, "Student not found", "NOT_FOUND");
    } else if (req.user.role !== "ADMIN") {
      const a = await loadAccess(req);
      if (!a.staff) {
        const h = await db.student_class_history.findOne({ where: { student_id: st.id, status: "CURRENT" } });
        const ok = h && (a.class_teacher_of || []).concat(a.teaches || []).some((c) => c.class_level_id === h.class_level_id);
        if (!ok) throw fail(404, "Student not found", "NOT_FOUND");
      }
    }
    const to = isDay(req.query.to) ? req.query.to : today();
    const from = isDay(req.query.from) ? req.query.from : new Date(Date.parse(`${to}T00:00:00Z`) - 29 * 86400000).toISOString().slice(0, 10);
    const rec = await db.att_student.findAll({ where: { school_id, student_id: st.id, day: { [Op.between]: [from, to] } }, order: [["day", "DESC"]] });
    const slots = rec.length ? await db.tt_slot.findAll({ where: { id: [...new Set(rec.map((r) => r.slot_id))] } }) : [];
    const views = Object.fromEntries((await slotViews(school_id, slots)).map((v) => [v.id, v]));
    const counts = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 };
    rec.forEach((r) => counts[r.status]++);
    const total = rec.length;
    res.json({
      student: { id: st.id, name: fullName(st.reg_user || st.user) }, from, to, counts, total,
      rate: total ? Math.round(((counts.PRESENT + counts.LATE) / total) * 100) : null,
      records: rec.map((r) => ({ day: r.day, status: r.status, note: r.note, subject: views[r.slot_id] ? views[r.slot_id].subject : "", start_time: views[r.slot_id] ? views[r.slot_id].start_time : "" })),
    });
  } catch (e) { sendError(res, e); }
};

// class report (school staff)
exports.classReport = async (req, res) => {
  try {
    const school_id = schoolOf(req); const a = await loadAccess(req);
    if (!(a.admin || a.staff || a.teacher)) throw fail(403, "You cannot see this report", "FORBIDDEN_ROLE");
    const { class_level_id, sub_class_level_id } = req.query;
    if (!class_level_id) throw fail(400, "Choose a class", "BAD_CLASS");
    const { c } = await classInfo(school_id, class_level_id, sub_class_level_id || null);
    if (!(a.admin || a.staff) && !(a.class_teacher_of || []).concat(a.teaches || []).some((x) => x.class_level_id === c.id)) throw fail(403, "Not your class", "FORBIDDEN_ROLE");
    const to = isDay(req.query.to) ? req.query.to : today();
    const from = isDay(req.query.from) ? req.query.from : new Date(Date.parse(`${to}T00:00:00Z`) - 29 * 86400000).toISOString().slice(0, 10);
    const roster = await rosterOf(school_id, { class_level_id: c.id, sub_class_level_id: sub_class_level_id || null });
    const rec = roster.length ? await db.att_student.findAll({ where: { school_id, student_id: roster.map((s) => s.student_id), day: { [Op.between]: [from, to] } } }) : [];
    const per = {};
    rec.forEach((r) => { const o = (per[r.student_id] ||= { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 }); o[r.status]++; });
    res.json({
      from, to,
      students: roster.map((s) => { const o = per[s.student_id] || { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 }; const t = o.PRESENT + o.ABSENT + o.LATE + o.EXCUSED; return { ...s, ...o, total: t, rate: t ? Math.round(((o.PRESENT + o.LATE) / t) * 100) : null }; }),
    });
  } catch (e) { sendError(res, e); }
};
