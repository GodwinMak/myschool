// Who may chat with whom. One rule, used from both sides:
//   a teacher and a parent may chat when the teacher can see that parent --
//   head / academic / discipline teachers see every parent of the school; other teachers see the
//   parents of the students in the classes they are class teacher of or teach.
// (This is the same rule the Users page applies to teachers.)
const db = require("../models");
const { loadAccess, inScope } = require("./teacherAccess");
const { classLabel } = require("./subjectGroups");

const fullName = (u) => [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ") || u.username || "User";
const asReq = (user) => ({ user: { id: user.id, role: user.role, school_id: user.school_id } });

// "Baraka (Grade 3), Neema (Grade 5)" for each parent id
async function childrenOf(parentIds) {
  const out = {};
  if (!parentIds.length) return out;
  const studs = await db.student.findAll({ where: { parent_id: parentIds } });
  if (!studs.length) return out;
  const [users, hist] = await Promise.all([
    db.user.findAll({ where: { id: studs.map((s) => s.user_id).filter(Boolean) }, attributes: ["id", "first_name", "middle_name", "last_name", "username"] }),
    db.student_class_history.findAll({ where: { student_id: studs.map((s) => s.id), status: "CURRENT" } }),
  ]);
  const classes = hist.length ? await db.class_level.findAll({ where: { id: [...new Set(hist.map((h) => h.class_level_id))] } }) : [];
  const clsById = Object.fromEntries(classes.map((c) => [c.id, c]));
  const uById = Object.fromEntries(users.map((u) => [u.id, u]));
  for (const s of studs) {
    const h = hist.find((x) => x.student_id === s.id);
    const c = h && clsById[h.class_level_id];
    (out[s.parent_id] ||= []).push({ name: uById[s.user_id] ? fullName(uById[s.user_id]) : "Student", class_label: c ? classLabel(c) : null, class_level_id: h ? h.class_level_id : null, sub_class_level_id: h ? h.sub_class_level_id || null : null });
  }
  return out;
}

// profile rows (parent or teacher) joined with their accounts of one school
const withUsers = async (Model, where, schoolId) => {
  const rows = await Model.findAll({ where });
  if (!rows.length) return [];
  const users = await db.user.findAll({ where: { id: rows.map((r) => r.user_id), school_id: schoolId } });
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));
  return rows.filter((r) => byId[r.user_id]).map((r) => ({ row: r, user: byId[r.user_id] }));
};

// parents (profile + account) this teacher may see
async function parentsVisibleToTeacher(teacherUser) {
  const access = await loadAccess(asReq(teacherUser));
  const schoolId = teacherUser.school_id;
  let parentRows;
  if (access.staff) {
    parentRows = await withUsers(db.parent, {}, schoolId);
  } else {
    const classIds = [...new Set(access.scope.map((x) => x.class_level_id))];
    const hist = classIds.length ? await db.student_class_history.findAll({ where: { status: "CURRENT", class_level_id: classIds } }) : [];
    const mine = hist.filter((h) => inScope(access, h.class_level_id, h.sub_class_level_id || null)).map((h) => h.student_id);
    const studs = mine.length ? await db.student.findAll({ where: { id: mine, school_id: schoolId }, attributes: ["parent_id"] }) : [];
    const ids = [...new Set(studs.map((s) => s.parent_id).filter(Boolean))];
    parentRows = ids.length ? await withUsers(db.parent, { id: ids }, schoolId) : [];
  }
  const kids = await childrenOf(parentRows.map((p) => p.row.id));
  return parentRows.map((p) => ({ user_id: p.row.user_id, parent_id: p.row.id, name: fullName(p.user), phone: p.user.phone || null, children: kids[p.row.id] || [] }));
}

// teachers who may chat with this parent (parent -> teachers is the mirror of the rule above)
async function teachersVisibleToParent(parentUser) {
  const schoolId = parentUser.school_id;
  const parent = await db.parent.findOne({ where: { user_id: parentUser.id } });
  if (!parent) return [];
  const kids = (await childrenOf([parent.id]))[parent.id] || [];
  const teachers = await withUsers(db.teacher, {}, schoolId);
  if (!teachers.length) return [];
  const tIds = teachers.map((t) => t.row.id);
  const [roles, subj] = await Promise.all([
    db.teacher_role.findAll({ where: { teacher_id: tIds } }),
    db.subject_class_level.findAll({ where: { teacher_id: tIds } }),
  ]);
  const covers = (rowClass, rowSub, k) => rowClass === k.class_level_id && (!rowSub || !k.sub_class_level_id || rowSub === k.sub_class_level_id);
  const out = [];
  for (const { row: t, user: tu } of teachers) {
    const mine = roles.filter((r) => r.teacher_id === t.id);
    const staffRole = mine.find((r) => ["HEAD_TEACHER", "ACADEMIC", "DISCIPLINE"].includes(r.role));
    const ct = kids.filter((k) => mine.some((r) => r.role === "CLASS_TEACHER" && covers(r.class_level_id, r.sub_class_level_id, k)));
    const tt = kids.filter((k) => subj.some((x) => x.teacher_id === t.id && covers(x.class_level_id, x.sub_class_level_id, k)));
    if (!staffRole && !ct.length && !tt.length) continue;
    const label = { HEAD_TEACHER: "Head teacher", ACADEMIC: "Academic teacher", DISCIPLINE: "Discipline teacher" };
    const parts = [];
    if (staffRole) parts.push(label[staffRole.role]);
    if (ct.length) parts.push(`Class teacher of ${[...new Set(ct.map((k) => k.name))].join(", ")}`);
    else if (tt.length) parts.push(`Teaches ${[...new Set(tt.map((k) => k.name))].join(", ")}`);
    out.push({ user_id: t.user_id, name: fullName(tu), phone: null, subtitle: parts.join(" · ") });
  }
  return out;
}

// the school admin may chat with any teacher or parent of the school
async function allPeopleOfSchool(schoolId) {
  const [teachers, parents] = await Promise.all([withUsers(db.teacher, {}, schoolId), withUsers(db.parent, {}, schoolId)]);
  const kids = await childrenOf(parents.map((p) => p.row.id));
  return [
    ...teachers.map((t) => ({ user_id: t.user.id, name: fullName(t.user), role: "TEACHER", subtitle: "Teacher", children: [] })),
    ...parents.map((p) => ({ user_id: p.user.id, name: fullName(p.user), role: "PARENT", subtitle: "", children: kids[p.row.id] || [] })),
  ];
}

// may these two accounts (one TEACHER, one PARENT, same school) chat? An ADMIN may chat with a teacher or parent.
async function canChat(userA, userB) {
  const admin = [userA, userB].find((u) => u.role === "ADMIN");
  if (admin) {
    const other = userA === admin ? userB : userA;
    return ["TEACHER", "PARENT"].includes(other.role) && other.school_id === admin.school_id;
  }
  const teacher = [userA, userB].find((u) => u.role === "TEACHER");
  const parent = [userA, userB].find((u) => u.role === "PARENT");
  if (!teacher || !parent || teacher.school_id !== parent.school_id) return false;
  return (await parentsVisibleToTeacher(teacher)).some((p) => p.user_id === parent.id);
}

module.exports = { allPeopleOfSchool, fullName, childrenOf, parentsVisibleToTeacher, teachersVisibleToParent, canChat };
