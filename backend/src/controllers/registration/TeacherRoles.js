// Roles of the school's teachers (Settings of a teacher, and the class pages).
//   * school-wide roles: HEAD_TEACHER, ACADEMIC, DISCIPLINE
//   * CLASS_TEACHER: for a whole class, or for one sub-class of a split class
// A teacher can hold any number of roles at the same time.
// The school always comes from the token; ids from other schools are "not found".
const db = require("../../models");
const { Op } = require("sequelize");

const Teacher = db.teacher;
const User = db.user;
const TeacherRole = db.teacher_role;
const ClassLevel = db.class_level;
const SubClassLevel = db.sub_class_level;

const SCHOOL_WIDE = ["HEAD_TEACHER", "ACADEMIC", "DISCIPLINE"];
const ASSIGNABLE = [...SCHOOL_WIDE, "CLASS_TEACHER"];
const SINGLE_HOLDER = ["HEAD_TEACHER"]; // only one head teacher per school

const fail = (status, message, code, extra) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  e.extra = extra;
  return e;
};
const sendError = (res, e) =>
  e.status
    ? res.status(e.status).json({ code: e.code, message: e.message, ...(e.extra || {}) })
    : res.status(500).json({ message: "Something went wrong", error: e.message });

const schoolOf = (req) => {
  const id = req.user && req.user.school_id;
  // routes decide who gets here (admin, or head / academic teachers for class teachers)
  if (!id || !["ADMIN", "TEACHER"].includes(req.user.role)) throw fail(403, "Only a school admin can do this", "FORBIDDEN_ROLE");
  return id;
};

const classLabel = (cl) => `${cl.prefix === "FORM" ? "Form" : "Grade"} ${cl.level_number}`;
const fullName = (u) => [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ");

// teachers of this school: [{ teacher, user }]
const schoolTeachers = async (schoolId, where = {}) => {
  const rows = await Teacher.findAll({
    where,
    include: [{ model: User, required: true, attributes: ["id", "first_name", "middle_name", "last_name", "email", "status"], where: { school_id: schoolId } }],
  });
  return rows.map((t) => ({ teacher: t, user: t.reg_user || t.user }));
};

// Turn stored role rows into display rows.
const describe = async (rows, schoolId) => {
  const classIds = [...new Set(rows.map((r) => r.class_level_id).filter(Boolean))];
  const subIds = [...new Set(rows.map((r) => r.sub_class_level_id).filter(Boolean))];
  const classes = classIds.length ? await ClassLevel.findAll({ where: { id: classIds, school_id: schoolId } }) : [];
  const subs = subIds.length ? await SubClassLevel.findAll({ where: { id: subIds } }) : [];
  const cById = Object.fromEntries(classes.map((c) => [c.id, c]));
  const sById = Object.fromEntries(subs.map((s) => [s.id, s]));
  return rows.map((r) => {
    const cl = cById[r.class_level_id];
    const sub = sById[r.sub_class_level_id];
    let scope = null;
    if (r.role === "CLASS_TEACHER" && cl) scope = sub ? `${classLabel(cl)} ${sub.name}` : `${classLabel(cl)} (whole class)`;
    return {
      id: r.id,
      teacher_id: r.teacher_id,
      role: r.role,
      class_level_id: r.class_level_id || null,
      sub_class_level_id: r.sub_class_level_id || null,
      scope,
    };
  });
};

// GET /api/teacher/list -> the school's teachers with their roles
exports.listTeachers = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const teachers = await schoolTeachers(schoolId);
    const rows = teachers.length ? await TeacherRole.findAll({ where: { teacher_id: teachers.map((t) => t.teacher.id), role: { [Op.ne]: "NORMAL" } } }) : [];
    const roles = await describe(rows, schoolId);
    res.json({
      teachers: teachers
        .map(({ teacher, user }) => ({
          id: teacher.id,
          user_id: user.id,
          name: fullName(user),
          email: user.email || "",
          roles: roles.filter((r) => r.teacher_id === teacher.id),
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/teacher/user/:userId/roles
exports.getTeacherRoles = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const found = (await schoolTeachers(schoolId))
      .find((t) => t.user.id === req.params.userId);
    if (!found) throw fail(404, "Teacher not found");
    const rows = await TeacherRole.findAll({ where: { teacher_id: found.teacher.id, role: { [Op.ne]: "NORMAL" } } });
    res.json({ teacher_id: found.teacher.id, roles: await describe(rows, schoolId) });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/teacher/roles { teacher_id, role, class_level_id?, sub_class_level_id?, replace? }
exports.assignRole = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const { teacher_id, role, replace } = req.body || {};
    if (!ASSIGNABLE.includes(role)) throw fail(400, `role must be one of ${ASSIGNABLE.join(", ")}`);
    if (req.user.role === "TEACHER" && role !== "CLASS_TEACHER") throw fail(403, "Only the admin can give this role", "FORBIDDEN_ROLE");

    const mine = (await schoolTeachers(schoolId, { id: teacher_id || null }))[0];
    if (!mine) throw fail(404, "Teacher not found");

    let classId = null;
    let subId = null;
    if (role === "CLASS_TEACHER") {
      const cl = await ClassLevel.findOne({ where: { id: req.body.class_level_id || null, school_id: schoolId } });
      if (!cl) throw fail(400, "Choose a class from your school", "BAD_CLASS");
      classId = cl.id;
      if (req.body.sub_class_level_id) {
        const sub = await SubClassLevel.findOne({ where: { id: req.body.sub_class_level_id, class_level_id: cl.id } });
        if (!sub) throw fail(400, "That sub-class does not belong to the chosen class", "BAD_SUBCLASS");
        subId = sub.id;
      }
    } else if (req.body.class_level_id || req.body.sub_class_level_id) {
      throw fail(400, "This role is for the whole school, not for a class");
    }

    const result = await db.sequelize.transaction(async (t) => {
      const sameScope = { role, class_level_id: classId, sub_class_level_id: subId };
      const mineAlready = await TeacherRole.findOne({ where: { ...sameScope, teacher_id: mine.teacher.id }, transaction: t });
      if (mineAlready) throw fail(409, "This teacher already has this role", "ALREADY_HAS_ROLE");

      // One class teacher per class / sub-class, one head teacher per school.
      let holders = [];
      if (role === "CLASS_TEACHER") {
        holders = await TeacherRole.findAll({ where: sameScope, transaction: t });
      } else if (SINGLE_HOLDER.includes(role)) {
        const ids = (await schoolTeachers(schoolId)).map((x) => x.teacher.id);
        holders = await TeacherRole.findAll({ where: { role, teacher_id: ids }, transaction: t });
      }
      if (holders.length) {
        if (!replace) {
          const other = (await schoolTeachers(schoolId, { id: holders[0].teacher_id }))[0];
          throw fail(409, `${other ? fullName(other.user) : "Another teacher"} already holds this role`, "ROLE_TAKEN", { holder: other ? fullName(other.user) : null });
        }
        await TeacherRole.destroy({ where: { id: holders.map((h) => h.id) }, transaction: t });
      }
      return TeacherRole.create({ teacher_id: mine.teacher.id, ...sameScope }, { transaction: t });
    });

    res.status(201).json({ message: "Role assigned", role: (await describe([result], schoolId))[0] });
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/teacher/roles/:id
exports.removeRole = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const row = await TeacherRole.findByPk(req.params.id);
    const owner = row ? (await schoolTeachers(schoolId, { id: row.teacher_id }))[0] : null;
    if (!row || !owner) throw fail(404, "Role not found");
    if (req.user.role === "TEACHER" && row.role !== "CLASS_TEACHER") throw fail(403, "Only the admin can remove this role", "FORBIDDEN_ROLE");
    await row.destroy();
    res.json({ message: "Role removed" });
  } catch (e) {
    sendError(res, e);
  }
};

// Used by the class details page: who is the class teacher of each scope?
exports.classTeachersOf = async (classId, schoolId) => {
  const rows = await TeacherRole.findAll({ where: { role: "CLASS_TEACHER", class_level_id: classId } });
  if (!rows.length) return [];
  const teachers = await schoolTeachers(schoolId, { id: rows.map((r) => r.teacher_id) });
  const nameById = Object.fromEntries(teachers.map((t) => [t.teacher.id, fullName(t.user)]));
  return rows
    .filter((r) => nameById[r.teacher_id])
    .map((r) => ({ role_id: r.id, teacher_id: r.teacher_id, name: nameById[r.teacher_id], sub_class_level_id: r.sub_class_level_id || null }));
};
