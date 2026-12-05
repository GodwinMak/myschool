// Which teacher teaches each subject a class takes. The list is made of "teaching groups":
// a subject taught to a class, or to one sub-class of a split class (see utils/subjectGroups).
// Rules: the group must be one the class actually takes; subject, class and teacher belong to
// the token's school. Giving a sub-class its own teacher when the whole class had one keeps
// that teacher for the other sub-classes.
const db = require("../../models");
const { buildGroups, classLabel, levelOfClass } = require("../../utils/subjectGroups");

const Subject = db.subject;
const Alloc = db.subject_class_level;
const ClassSubject = db.class_subject;
const ClassLevel = db.class_level;
const SubClassLevel = db.sub_class_level;
const Teacher = db.teacher;
const User = db.user;

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const schoolOf = (req, write) => {
  const id = req.user && req.user.school_id;
  // the route lets in the admin and the head / academic teachers
  if (!id || !["ADMIN", "TEACHER"].includes(req.user.role)) throw fail(403, write ? "Only a school admin can do this" : "This belongs to a school account", "FORBIDDEN_ROLE");
  return id;
};
const fullName = (u) => [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ");

const schoolTeachers = async (schoolId, where = {}) => {
  const rows = await Teacher.findAll({
    where,
    include: [{ model: User, required: true, attributes: ["first_name", "middle_name", "last_name", "status"], where: { school_id: schoolId } }],
  });
  return rows.map((t) => ({ id: t.id, name: fullName(t.reg_user || t.user) })).sort((a, b) => a.name.localeCompare(b.name));
};

const load = async (schoolId) => {
  const [subjects, classes, teachers] = await Promise.all([
    Subject.findAll({ where: { school_id: schoolId } }),
    ClassLevel.findAll({ where: { school_id: schoolId }, order: [["prefix", "ASC"], ["level_number", "ASC"]] }),
    schoolTeachers(schoolId),
  ]);
  const ids = subjects.map((s) => s.id);
  const streams = classes.length ? await SubClassLevel.findAll({ where: { class_level_id: classes.map((c) => c.id) } }) : [];
  const offerings = ids.length ? await ClassSubject.findAll({ where: { subject_id: ids } }) : [];
  const allocs = ids.length ? await Alloc.findAll({ where: { subject_id: ids } }) : [];
  return { subjects, classes, teachers, streams, offerings, allocs };
};

// GET /api/subject/allocations
exports.list = async (req, res) => {
  try {
    const schoolId = schoolOf(req, false);
    const d = await load(schoolId);
    const tBy = Object.fromEntries(d.teachers.map((t) => [t.id, t.name]));
    const groups = buildGroups(d)
      .map((g) => ({ ...g, teacher: g.teacher_id ? tBy[g.teacher_id] || "Unknown teacher" : null }))
      .sort((a, b) => a.subject.localeCompare(b.subject) || a.class_label.localeCompare(b.class_label, undefined, { numeric: true }) || String(a.sub_class).localeCompare(String(b.sub_class)));
    res.json({
      teachers: d.teachers,
      classes: d.classes.map((c) => ({ id: c.id, label: classLabel(c), school_level: levelOfClass(c) })),
      subjects: d.subjects.map((s) => ({ id: s.id, name: s.subject_name, code: s.subject_code || "", school_level: s.school_level })).sort((a, b) => a.name.localeCompare(b.name)),
      groups,
      summary: { groups: groups.length, allocated: groups.filter((g) => g.teacher_id).length, not_allocated: groups.filter((g) => !g.teacher_id).length, subjects_offered: d.subjects.filter((s) => d.offerings.some((o) => o.subject_id === s.id)).length },
    });
  } catch (e) {
    sendError(res, e);
  }
};

// Set (or clear, with teacher_id null) the teacher of one group, inside a transaction.
async function applyOne(d, g, teacherId, t) {
  const groups = buildGroups(d);
  const found = groups.find((x) => x.subject_id === g.subject_id && x.class_level_id === g.class_level_id && (x.sub_class_level_id || null) === (g.sub_class_level_id || null));
  if (!found) throw fail(400, "That subject is not given to that class yet. Allocate it to the class first.", "NOT_OFFERED");
  const key = { subject_id: g.subject_id, class_level_id: g.class_level_id };
  const here = d.allocs.filter((a) => a.subject_id === key.subject_id && a.class_level_id === key.class_level_id);
  const whole = here.find((a) => !a.sub_class_level_id);
  const subId = g.sub_class_level_id || null;

  const upsert = async (sid, teacher) => {
    const row = d.allocs.find((a) => a.subject_id === key.subject_id && a.class_level_id === key.class_level_id && (a.sub_class_level_id || null) === sid);
    if (!teacher) {
      if (row) {
        await row.destroy({ transaction: t });
        d.allocs.splice(d.allocs.indexOf(row), 1);
      }
      return;
    }
    if (row) await row.update({ teacher_id: teacher }, { transaction: t });
    else d.allocs.push(await Alloc.create({ ...key, sub_class_level_id: sid, teacher_id: teacher }, { transaction: t }));
  };

  if (!subId) return upsert(null, teacherId); // class that is not split
  if (whole) {
    // the whole-class teacher stays with every other sub-class that takes the subject
    const others = groups.filter((x) => x.subject_id === key.subject_id && x.class_level_id === key.class_level_id && x.sub_class_level_id && x.sub_class_level_id !== subId);
    await upsert(null, null);
    for (const o of others) await upsert(o.sub_class_level_id, whole.teacher_id);
  }
  return upsert(subId, teacherId);
}

const ownTeacher = async (schoolId, id) => {
  if (!id) return null;
  const [tch] = await schoolTeachers(schoolId, { id });
  if (!tch) throw fail(400, "Choose a teacher from your school", "BAD_TEACHER");
  return tch.id;
};

// POST /api/subject/allocations/set { groups: [{ subject_id, class_level_id, sub_class_level_id? }], teacher_id | null }
exports.set = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const b = req.body || {};
    const list = Array.isArray(b.groups) ? b.groups : [];
    if (!list.length) throw fail(400, "Choose at least one subject", "NOTHING_CHOSEN");
    if (list.length > 500) throw fail(400, "Too many at once", "TOO_MANY");
    const teacherId = await ownTeacher(schoolId, b.teacher_id);
    const d = await load(schoolId);
    const t = await db.sequelize.transaction();
    try {
      for (const g of list) await applyOne(d, g, teacherId, t);
      await t.commit();
    } catch (e) {
      await t.rollback();
      throw e;
    }
    res.json({ message: teacherId ? `Teacher allocated to ${list.length} subject${list.length === 1 ? "" : "s"}` : "Teacher removed", changed: list.length });
  } catch (e) {
    sendError(res, e);
  }
};
