// What a signed-in school user may do, worked out from the account and (for teachers) the roles
// the admin gave them. One place decides, so every route and the screens agree.
//
//   ADMIN                          everything in the school
//   TEACHER with HEAD_TEACHER      sees everything; finance is read-only
//   TEACHER with ACADEMIC          sees everything except finance; edits classes (class teacher,
//                                  moving students), subject allocation, exams and marks
//   TEACHER with DISCIPLINE        sees everything except finance and subjects; no edits
//   TEACHER (CLASS_TEACHER/NORMAL) sees only the classes they are class teacher of or teach
const db = require("../models");

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });

async function loadAccess(req) {
  if (req._access) return req._access;
  const u = req.user || {};
  const base = { role: u.role, school_id: u.school_id, admin: false, teacher: false, staff: false, head: false, academic: false, discipline: false, basic: false, scope: [], teacher_id: null, class_teacher_of: [], teaches: [] };
  if (u.role === "ADMIN") {
    req._access = { ...base, admin: true, staff: true, head: true, academic: true };
    return req._access;
  }
  if (u.role !== "TEACHER" || !u.school_id) {
    req._access = base;
    return base;
  }
  const t = await db.teacher.findOne({ where: { user_id: u.id } });
  if (!t) {
    req._access = { ...base, teacher: true, basic: true };
    return req._access;
  }
  const roles = await db.teacher_role.findAll({ where: { teacher_id: t.id } });
  const has = (r) => roles.some((x) => x.role === r);
  const head = has("HEAD_TEACHER");
  const academic = has("ACADEMIC");
  const discipline = has("DISCIPLINE");
  const classTeacher = roles.filter((x) => x.role === "CLASS_TEACHER").map((x) => ({ class_level_id: x.class_level_id, sub_class_level_id: x.sub_class_level_id || null }));
  const teaches = (await db.subject_class_level.findAll({ where: { teacher_id: t.id } })).map((x) => ({ subject_id: x.subject_id, class_level_id: x.class_level_id, sub_class_level_id: x.sub_class_level_id || null }));
  const staff = head || academic || discipline;
  const scope = [...classTeacher, ...teaches.map(({ class_level_id, sub_class_level_id }) => ({ class_level_id, sub_class_level_id }))];
  req._access = { ...base, teacher: true, teacher_id: t.id, staff, head, academic, discipline, basic: !staff, class_teacher_of: classTeacher, teaches, scope };
  return req._access;
}

// is this class (and sub-class) inside what a basic teacher may see?
const inScope = (a, classId, subId) =>
  a.staff || a.admin || a.scope.some((s) => s.class_level_id === classId && (!s.sub_class_level_id || !subId || s.sub_class_level_id === subId));

// the permissions the screens need, as plain flags
const flagsOf = (a) => ({
  role: a.admin ? "ADMIN" : "TEACHER",
  teacher_roles: [a.head && "HEAD_TEACHER", a.academic && "ACADEMIC", a.discipline && "DISCIPLINE", a.class_teacher_of.length && "CLASS_TEACHER"].filter(Boolean),
  scope: a.admin ? "ALL" : a.staff ? "ALL" : "OWN",
  can: {
    dashboard_full: a.admin || a.staff,
    see_users: a.admin || a.staff || a.teacher,
    edit_users: a.admin,
    see_classes: a.admin || a.teacher,
    edit_classes: a.admin,
    edit_class_teacher: a.admin || a.head || a.academic,
    move_students: a.admin || a.head || a.academic,
    see_subjects: a.admin || a.head || a.academic,
    edit_allocations: a.admin || a.head || a.academic,
    manage_subjects: a.admin,
    see_academic: a.admin || a.teacher,
    edit_academic: a.admin || a.head || a.academic,
    enter_marks: a.admin || a.head || a.academic || (a.teacher && a.teaches.length > 0),
    edit_calendar: a.admin,
    post_announcements: a.admin || a.head || a.academic || a.discipline,
    see_finance: a.admin || a.head,
    edit_finance: a.admin,
    see_settings: a.admin,
    comment_reports: a.admin || a.head || a.academic || a.class_teacher_of.length > 0,
  },
});

// route guard: needs((access) => boolean)
const needs = (check) => async (req, res, next) => {
  try {
    if (req.user && ["SYSTEM ADMIN", "SYSTEM_ADMIN"].includes(req.user.role)) return next();
    const a = await loadAccess(req);
    if (a.school_id && check(a)) return next();
    return res.status(403).json({ code: "FORBIDDEN_ROLE", message: "You do not have permission to do this" });
  } catch (e) {
    return next(e);
  }
};

module.exports = { loadAccess, inScope, flagsOf, fail, needs };
