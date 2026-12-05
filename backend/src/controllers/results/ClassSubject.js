// Which subjects each class takes: the whole class, or only some of its sub-classes.
// The subject's level must match the class (Grade = Primary, Form 1-4 = O-Level, Form 5-6 =
// A-Level). Taking a subject away from a class also removes the teacher that was allocated
// to it, but only after the admin has been told (409 HAS_TEACHER, then force).
const db = require("../../models");
const { classLabel, levelOfClass } = require("../../utils/subjectGroups");

const Subject = db.subject;
const ClassLevel = db.class_level;
const SubClassLevel = db.sub_class_level;
const ClassSubject = db.class_subject;
const Alloc = db.subject_class_level;
const Teacher = db.teacher;
const User = db.user;

const fail = (status, message, code, extra) => Object.assign(new Error(message), { status, code, extra });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.extra || {}), ...(e.status ? {} : { error: e.message }) });
const schoolOf = (req, write) => {
  const id = req.user && req.user.school_id;
  if (!id || (write && req.user.role !== "ADMIN")) throw fail(403, write ? "Only a school admin can do this" : "This belongs to a school account", "FORBIDDEN_ROLE");
  return id;
};

// GET /api/subject/class-subjects
exports.list = async (req, res) => {
  try {
    const schoolId = schoolOf(req, false);
    const [subjects, classes] = await Promise.all([
      Subject.findAll({ where: { school_id: schoolId }, order: [["subject_name", "ASC"]] }),
      ClassLevel.findAll({ where: { school_id: schoolId }, order: [["prefix", "ASC"], ["level_number", "ASC"]] }),
    ]);
    const streams = classes.length ? await SubClassLevel.findAll({ where: { class_level_id: classes.map((c) => c.id) }, order: [["name", "ASC"]] }) : [];
    const offerings = subjects.length ? await ClassSubject.findAll({ where: { subject_id: subjects.map((s) => s.id) } }) : [];
    res.json({
      subjects: subjects.map((s) => ({ id: s.id, name: s.subject_name, code: s.subject_code || "", source: s.source, school_level: s.school_level })),
      classes: classes.map((c) => ({ id: c.id, label: classLabel(c), school_level: levelOfClass(c), streams: streams.filter((s) => s.class_level_id === c.id).map((s) => ({ id: s.id, name: s.name })) })),
      offerings: offerings.map((o) => ({ id: o.id, subject_id: o.subject_id, class_level_id: o.class_level_id, sub_class_level_id: o.sub_class_level_id || null })),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/subject/class-subjects
// { class_level_id, items: [{ subject_id, mode: "NONE" | "WHOLE" | "SUBS", sub_class_level_ids?: [] }], force? }
exports.set = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const b = req.body || {};
    const cl = await ClassLevel.findOne({ where: { id: b.class_level_id || null, school_id: schoolId } });
    if (!cl) throw fail(400, "Choose a class from your school", "BAD_CLASS");
    const items = Array.isArray(b.items) ? b.items : [];
    if (!items.length) throw fail(400, "Nothing to change", "NOTHING_CHOSEN");
    if (items.length > 200) throw fail(400, "Too many changes at once", "TOO_MANY");
    const streams = await SubClassLevel.findAll({ where: { class_level_id: cl.id } });
    const level = levelOfClass(cl);

    // validate and normalise every item first
    const plan = [];
    for (const it of items) {
      const subject = await Subject.findOne({ where: { id: it.subject_id || null, school_id: schoolId } });
      if (!subject) throw fail(400, "Choose subjects from your school", "BAD_SUBJECT");
      if (subject.school_level !== level) throw fail(400, `${subject.subject_name} is a ${subject.school_level} subject and cannot be given to ${classLabel(cl)}`, "LEVEL_MISMATCH");
      let mode = String(it.mode || "").toUpperCase();
      let subs = [];
      if (!["NONE", "WHOLE", "SUBS"].includes(mode)) throw fail(400, "mode must be NONE, WHOLE or SUBS", "BAD_MODE");
      if (mode === "SUBS") {
        if (!streams.length) throw fail(400, `${classLabel(cl)} has no sub-classes`, "BAD_SUBCLASS");
        subs = [...new Set((it.sub_class_level_ids || []).map(String))];
        if (subs.some((id) => !streams.some((s) => s.id === id))) throw fail(400, "That sub-class does not belong to this class", "BAD_SUBCLASS");
        if (!subs.length) mode = "NONE";
        else if (subs.length === streams.length) mode = "WHOLE"; // every sub-class = the whole class
      }
      plan.push({ subject, mode, subs });
    }

    // teachers that would lose their subject
    const affected = [];
    for (const p of plan) {
      const allocs = await Alloc.findAll({ where: { subject_id: p.subject.id, class_level_id: cl.id } });
      for (const a of allocs) {
        const keep = p.mode === "WHOLE" ? true : p.mode === "SUBS" ? !!a.sub_class_level_id && p.subs.includes(a.sub_class_level_id) : false;
        if (!keep) affected.push({ alloc: a, subject: p.subject.subject_name, sub: a.sub_class_level_id ? (streams.find((s) => s.id === a.sub_class_level_id) || {}).name || null : null });
      }
    }
    if (affected.length && !b.force) {
      const teachers = await Teacher.findAll({ where: { id: [...new Set(affected.map((x) => x.alloc.teacher_id))] }, include: [{ model: User, required: true, attributes: ["first_name", "last_name"] }] });
      const nameOf = (id) => {
        const t = teachers.find((x) => x.id === id);
        const u = t && (t.reg_user || t.user);
        return u ? `${u.first_name} ${u.last_name}` : "a teacher";
      };
      throw fail(409, "Some of these subjects already have a teacher. Taking them away removes that teacher allocation.", "HAS_TEACHER", { affected: affected.map((x) => ({ subject: x.subject, class_label: classLabel(cl), sub_class: x.sub, teacher: nameOf(x.alloc.teacher_id) })) });
    }

    const t = await db.sequelize.transaction();
    try {
      for (const x of affected) await Alloc.destroy({ where: { id: x.alloc.id }, transaction: t });
      for (const p of plan) {
        await ClassSubject.destroy({ where: { subject_id: p.subject.id, class_level_id: cl.id }, transaction: t });
        if (p.mode === "WHOLE") await ClassSubject.create({ subject_id: p.subject.id, class_level_id: cl.id, sub_class_level_id: null }, { transaction: t });
        if (p.mode === "SUBS") for (const sid of p.subs) await ClassSubject.create({ subject_id: p.subject.id, class_level_id: cl.id, sub_class_level_id: sid }, { transaction: t });
      }
      await t.commit();
    } catch (e) {
      await t.rollback();
      throw e;
    }
    res.json({ message: "Saved", removed_teachers: affected.length });
  } catch (e) {
    sendError(res, e);
  }
};
