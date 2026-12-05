// GET /api/teacher/me/access: what the signed-in school user may see and do, and (for a teacher)
// the classes and subjects that belong to them.
const db = require("../../models");
const { loadAccess, flagsOf } = require("../../utils/teacherAccess");
const { classLabel } = require("../../utils/subjectGroups");

exports.myAccess = async (req, res) => {
  try {
    const a = await loadAccess(req);
    if (!a.school_id || !(a.admin || a.teacher)) return res.status(403).json({ code: "FORBIDDEN_ROLE", message: "School staff only" });
    const out = flagsOf(a);
    if (a.admin) return res.json({ ...out, classes: [] });

    // classes of this teacher: where they are class teacher and where they teach a subject
    const classIds = [...new Set(a.scope.map((s) => s.class_level_id).filter(Boolean))];
    const classes = classIds.length ? await db.class_level.findAll({ where: { id: classIds, school_id: a.school_id } }) : [];
    const subs = classIds.length ? await db.sub_class_level.findAll({ where: { class_level_id: classIds } }) : [];
    const subjectIds = [...new Set(a.teaches.map((t) => t.subject_id))];
    const subjects = subjectIds.length ? await db.subject.findAll({ where: { id: subjectIds } }) : [];
    const subjectName = Object.fromEntries(subjects.map((s) => [s.id, s.subject_name]));
    const hist = classIds.length ? await db.student_class_history.findAll({ where: { status: "CURRENT", class_level_id: classIds } }) : [];

    const rows = classes
      .sort((x, y) => x.prefix.localeCompare(y.prefix) || x.level_number - y.level_number)
      .map((c) => {
        const mineSubs = subs.filter((s) => s.class_level_id === c.id);
        const asClassTeacher = a.class_teacher_of.filter((r) => r.class_level_id === c.id);
        const teaching = a.teaches.filter((t) => t.class_level_id === c.id);
        // which sub-classes does this teacher cover? null = the whole class
        const covers = (subId) => [...asClassTeacher, ...teaching].some((s) => !s.sub_class_level_id || s.sub_class_level_id === subId);
        const wholeClass = [...asClassTeacher, ...teaching].some((s) => !s.sub_class_level_id);
        const visible = wholeClass || !mineSubs.length ? mineSubs : mineSubs.filter((s) => covers(s.id));
        const students = hist.filter((h) => h.class_level_id === c.id && (wholeClass || !mineSubs.length || visible.some((s) => s.id === h.sub_class_level_id))).length;
        return {
          id: c.id,
          label: classLabel(c),
          class_teacher: asClassTeacher.map((r) => ({ sub_class_level_id: r.sub_class_level_id, sub_class: mineSubs.find((s) => s.id === r.sub_class_level_id)?.name || null })),
          sub_classes: wholeClass ? mineSubs.map((s) => ({ id: s.id, name: s.name })) : visible.map((s) => ({ id: s.id, name: s.name })),
          subjects: teaching.map((t) => ({ subject_id: t.subject_id, name: subjectName[t.subject_id] || "Subject", sub_class_level_id: t.sub_class_level_id, sub_class: mineSubs.find((s) => s.id === t.sub_class_level_id)?.name || null })),
          students,
        };
      });
    res.json({ ...out, classes: rows });
  } catch (e) {
    res.status(500).json({ message: "Something went wrong", error: e.message });
  }
};
