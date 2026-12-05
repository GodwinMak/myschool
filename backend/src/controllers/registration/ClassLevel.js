const db = require("../../models");
const ClassLevel = db.class_level;
const School = db.school;
const ClassLevelFees = db.class_level_fees;
const SubClassLevel = db.sub_class_level;
const TeacherRole = db.teacher_role;
const SubjectAlloc = db.subject_class_level;
const ClassSubject = db.class_subject;
const { Op } = db.Sequelize;
const StudentClassHistory = db.student_class_history;
const { classTeachersOf } = require("./TeacherRoles");
const { loadAccess, inScope } = require("../../utils/teacherAccess");

const fail = (status, message, code) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
};
const sendError = (res, e, fallback) =>
  e.status ? res.status(e.status).json({ code: e.code, message: e.message }) : res.status(500).json({ message: fallback, error: e.message });

// The school always comes from the verified token. A class (or sub-class) that belongs to
// another school is reported as "not found".
const schoolOf = (req) => {
  const id = req.user && req.user.school_id;
  if (!id) throw fail(403, "Only a school admin can do this", "NO_SCHOOL");
  return id;
};
const ownClass = async (req, id) => {
  const cl = await ClassLevel.findOne({ where: { id: id || null, school_id: schoolOf(req) } });
  if (!cl) throw fail(404, "Class level not found");
  return cl;
};
const ownSub = async (req, id) => {
  const sub = await SubClassLevel.findByPk(id);
  if (!sub) throw fail(404, "Sub class level not found");
  await ownClass(req, sub.class_level_id).catch(() => {
    throw fail(404, "Sub class level not found");
  });
  return sub;
};
// Students currently placed in a class (one CURRENT history row per student).
const currentHistory = (where) => StudentClassHistory.findAll({ where: { status: "CURRENT", ...where } });
const cleanStreamName = (v) => {
  const name = String(v ?? "").trim().replace(/\s+/g, " ");
  if (!name || name.length > 10) throw fail(400, "Sub-class name is required (max 10 characters), e.g. A, B or East");
  return name;
};

exports.createClassLevel = async (req, res) => {
  try {
    const { prefix, level_number } = req.body;
    const school_id = schoolOf(req);
    const school = await School.findByPk(school_id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    const existingLevel = await ClassLevel.findOne({
      where: { school_id, prefix, level_number }
    });
    if (existingLevel) {
      return res.status(409).json({ message: "Class level already exists for this prefix and level number" });
    }
    const newClassLevel = await ClassLevel.create({
      school_id,
      prefix,
      level_number
    });

    res.status(201).json({ message: "Class level created successfully", classLevel: newClassLevel });
  } catch (error) {
    sendError(res, error, "Failed to create class level");
  }
};

exports.createClassLevelFees = async (req, res) => {
  try {
    const { class_level_id, amount } = req.body;
    await ownClass(req, class_level_id);
    const newClassLevelFees = await ClassLevelFees.create({
      class_level_id,
      amount
    });
    res.status(201).json({ message: "Class level fees created successfully", classLevelFees: newClassLevelFees });
  } catch (error) {
    sendError(res, error, "Failed to create class level fees");
  }
};

exports.updateClassLevel = async (req, res) => {
  try {
    const { class_level_id } = req.params;
    const { prefix, level_number } = req.body;
    const classLevel = await ownClass(req, class_level_id);
    const existingLevel = await ClassLevel.findOne({
      where: {
        school_id: classLevel.school_id,
        prefix,
        level_number,
        id: { [Op.ne]: class_level_id }
      }
    });
    if (existingLevel) {
      return res.status(409).json({ message: "Class level already exists for this prefix and level number" });
    }
    await classLevel.update({ prefix, level_number });
    res.status(200).json({ message: "Class level updated successfully", classLevel });
  } catch (error) {
    sendError(res, error, "Failed to update class level");
  }
};

exports.updateClassLevelFees = async (req, res) => {
  try {
    const { class_level_id } = req.params;
    const { amount } = req.body;
    await ownClass(req, class_level_id);
    const existingFee = await ClassLevelFees.findOne({ where: { class_level_id } });
    if (existingFee) {
      await existingFee.update({ amount });
      return res.status(200).json({ message: "Class level fees updated successfully", classLevelFees: existingFee });
    }
    const newClassLevelFees = await ClassLevelFees.create({
      class_level_id,
      amount
    });
    res.status(201).json({ message: "Class level fees created successfully", classLevelFees: newClassLevelFees });
  } catch (error) {
    sendError(res, error, "Failed to update class level fees");
  }
};

exports.createBulkClassLevel = async (req, res) => {
  try {
    const { class_levels } = req.body;
    const school_id = schoolOf(req);
    if (!Array.isArray(class_levels) || class_levels.length === 0) {
      return res.status(400).json({ message: "class_levels must be a non-empty array" });
    }
    const school = await School.findByPk(school_id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    const payloadKeys = new Set();
    for (const level of class_levels) {
      const key = `${level.prefix}:${level.level_number}`;
      if (payloadKeys.has(key)) {
        return res.status(400).json({ message: "Duplicate class levels in request" });
      }
      payloadKeys.add(key);
    }
    const existingLevels = await ClassLevel.findAll({
      where: { school_id }
    });
    const existingKeys = new Set(
      existingLevels.map((level) => `${level.prefix}:${level.level_number}`)
    );
    for (const key of payloadKeys) {
      if (existingKeys.has(key)) {
        return res.status(409).json({ message: "Class level already exists for this prefix and level number" });
      }
    }
    const newClassLevels = await ClassLevel.bulkCreate(
      class_levels.map((cl) => ({
        school_id,
        prefix: cl.prefix,
        level_number: cl.level_number
      }))
    );
    res.status(201).json({ message: "Bulk class levels created successfully", classLevels: newClassLevels });
  } catch (error) {
    sendError(res, error, "Failed to create bulk class levels");
  }
};

exports.createBulkClassLevelFees = async (req, res) => {
  try {
    const { class_level_fees } = req.body;
    if (!Array.isArray(class_level_fees) || class_level_fees.length === 0) {
      return res.status(400).json({ message: "class_level_fees must be a non-empty array" });
    }
    const mine = await ClassLevel.findAll({ where: { school_id: schoolOf(req), id: class_level_fees.map((f) => f.class_level_id) }, attributes: ["id"] });
    if (mine.length !== new Set(class_level_fees.map((f) => f.class_level_id)).size) {
      return res.status(404).json({ message: "Class level not found" });
    }
    const newClassLevelFees = await ClassLevelFees.bulkCreate(
      class_level_fees.map((fee) => ({
        class_level_id: fee.class_level_id,
        amount: fee.amount
      }))
    );
    res.status(201).json({ message: "Bulk class level fees created successfully", classLevelFees: newClassLevelFees });
  } catch (error) {
    sendError(res, error, "Failed to create bulk class level fees");
  }
};

exports.getClassLevelsBySchoolId = async (req, res) => {
  try {
    const { school_id } = req.params;
    const classLevels = await ClassLevel.findAll({ 
      where: { school_id },
      include: [
        {
          model: ClassLevelFees,
        }
      ] 
    });
    res.status(200).json({ classLevels });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Failed to retrieve class levels", error: error.message });
  }
};

exports.getClassLevelsWithFees = async (req, res) => {
  try {
    const { school_id } = req.params;
    const classLevels = await ClassLevel.findAll({ where: { school_id } });
    const classLevelIds = classLevels.map((level) => level.id);
    const fees = await ClassLevelFees.findAll({
      where: { class_level_id: classLevelIds }
    });
    const feeMap = fees.reduce((acc, fee) => {
      acc[fee.class_level_id] = fee;
      return acc;
    }, {});

    const levelsWithFees = classLevels.map((level) => ({
      ...level.toJSON(),
      fee: feeMap[level.id] || null
    }));

    res.status(200).json({ classLevels: levelsWithFees });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve class levels", error: error.message });
  }
};

exports.getClassLevelByStudentId = async (req, res) => {
  try {
    const { student_id } = req.params;
    const student = await db.student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    const classLevel = await ClassLevel.findByPk(student.class_level_id);
    if (!classLevel) {
      return res.status(404).json({ message: "Class level not found for student" });
    }
    res.status(200).json({ classLevel });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve class level for student", error: error.message });
  }
};


exports.deleteClassLevel = async (req, res) => {
  try {
    const classLevel = await ownClass(req, req.params.class_level_id);
    const students = await StudentClassHistory.count({ where: { class_level_id: classLevel.id } });
    if (students) {
      throw fail(409, `${students} student record${students === 1 ? "" : "s"} still belong to this class: move them to another class first`, "CLASS_HAS_STUDENTS");
    }
    const exams = await db.exam.count({ where: { class_level_id: classLevel.id } });
    if (exams) throw fail(409, `${exams} exam${exams === 1 ? "" : "s"} exist for this class, so it cannot be deleted`, "CLASS_HAS_EXAMS");
    const accounts = await db.student_fee_account.count({ where: { class_level_id: classLevel.id } });
    if (accounts) throw fail(409, "Fee accounts exist for this class, so it cannot be deleted", "CLASS_HAS_FEE_ACCOUNTS");

    await db.sequelize.transaction(async (t) => {
      const subs = await SubClassLevel.findAll({ where: { class_level_id: classLevel.id }, transaction: t });
      if (subs.length) await SubjectAlloc.destroy({ where: { sub_class_level_id: subs.map((x) => x.id) }, transaction: t });
      await SubjectAlloc.destroy({ where: { class_level_id: classLevel.id }, transaction: t });
      await ClassSubject.destroy({ where: { class_level_id: classLevel.id }, transaction: t });
      if (subs.length) await TeacherRole.destroy({ where: { sub_class_level_id: subs.map((x) => x.id) }, transaction: t });
      await TeacherRole.destroy({ where: { class_level_id: classLevel.id }, transaction: t });
      await SubClassLevel.destroy({ where: { class_level_id: classLevel.id }, transaction: t });
      await ClassLevelFees.destroy({ where: { class_level_id: classLevel.id }, transaction: t });
      await classLevel.destroy({ transaction: t });
    });
    res.status(200).json({ message: "Class level deleted successfully" });
  } catch (error) {
    sendError(res, error, "Failed to delete class level");
  }
};

exports.createSubClassLevel = async (req, res) => {
  try {
    const { class_level_id } = req.body;
    const classLevel = await ownClass(req, class_level_id);
    const name = cleanStreamName(req.body.name);
    const existing = await SubClassLevel.findOne({ where: { class_level_id: classLevel.id, name } });
    if (existing) throw fail(409, "This class already has a sub-class with that name", "DUPLICATE_NAME");
    const subClassLevel = await SubClassLevel.create({ class_level_id: classLevel.id, name });
    res.status(201).json({ message: "Sub class level created successfully", subClassLevel });
  } catch (error) {
    sendError(res, error, "Failed to create sub class level");
  }
};

exports.getSubClassLevelsByClassLevelId = async (req, res) => {
  try {
    const classLevel = await ownClass(req, req.params.class_level_id);
    const subClassLevels = await SubClassLevel.findAll({
      where: { class_level_id: classLevel.id },
      order: [["name", "ASC"]],
      include: [
        { model: ClassLevel },
        { model: db.teacher_role, required: false, include: [{ model: db.teacher }] },
        { model: db.student_class_history, required: false },
      ],
    });
    res.status(200).json({ subClassLevels });
  } catch (error) {
    sendError(res, error, "Failed to retrieve sub class levels");
  }
};

// A sub-class that still has students cannot be deleted: move them first, so nobody ends up
// in a class that no longer exists.
exports.deleteSubClassLevel = async (req, res) => {
  try {
    const sub = await ownSub(req, req.params.sub_class_level_id);
    const students = await currentHistory({ sub_class_level_id: sub.id });
    if (students.length) {
      throw fail(409, `${students.length} student${students.length === 1 ? " is" : "s are"} in this sub-class: move them first`, "SUB_HAS_STUDENTS");
    }
    const exams = await db.exam.count({ where: { sub_class_level_id: sub.id } });
    if (exams) throw fail(409, `${exams} exam${exams === 1 ? "" : "s"} exist for this sub-class, so it cannot be deleted`, "SUB_HAS_EXAMS");
    await db.sequelize.transaction(async (t) => {
      await TeacherRole.destroy({ where: { sub_class_level_id: sub.id }, transaction: t });
      await SubjectAlloc.destroy({ where: { sub_class_level_id: sub.id }, transaction: t });
      await ClassSubject.destroy({ where: { sub_class_level_id: sub.id }, transaction: t });
      await StudentClassHistory.update({ sub_class_level_id: null }, { where: { sub_class_level_id: sub.id }, transaction: t }); // completed years
      await sub.destroy({ transaction: t });
    });
    res.status(200).json({ message: "Sub class level deleted successfully" });
  } catch (error) {
    sendError(res, error, "Failed to delete sub class level");
  }
};

exports.updateSubClassLevel = async (req, res) => {
  try {
    const sub = await ownSub(req, req.params.sub_class_level_id);
    const name = cleanStreamName(req.body.name);
    const clash = await SubClassLevel.findOne({ where: { class_level_id: sub.class_level_id, name, id: { [Op.ne]: sub.id } } });
    if (clash) throw fail(409, "This class already has a sub-class with that name", "DUPLICATE_NAME");
    await sub.update({ name });
    res.status(200).json({ message: "Sub class level updated successfully", subClassLevel: sub });
  } catch (error) {
    sendError(res, error, "Failed to update sub class level");
  }
};

// ---------------------------------------------------------------------------
// A class works in one of two ways, chosen by the school:
//   * whole class  - no sub-classes; students belong to the class itself
//   * split class  - one or more sub-classes (A, B, East...); students belong to a sub-class
// The mode is simply "does the class have sub-classes".
// ---------------------------------------------------------------------------
const labelOf = (cl) => `${cl.prefix === "FORM" ? "Form" : "Grade"} ${cl.level_number}`;

const studentsOfClasses = async (classIds) => {
  const hist = classIds.length ? await currentHistory({ class_level_id: classIds }) : [];
  const students = hist.length
    ? await db.student.findAll({
        where: { id: hist.map((h) => h.student_id) },
        include: [{ model: db.user, required: true, attributes: ["id", "first_name", "middle_name", "last_name", "gender", "status"] }],
      })
    : [];
  const byId = Object.fromEntries(students.map((s) => [s.id, s]));
  return hist
    .filter((h) => byId[h.student_id])
    .map((h) => {
      const st = byId[h.student_id];
      const u = st.reg_user || st.user;
      return {
        student_id: st.id,
        user_id: u.id,
        name: [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" "),
        gender: u.gender,
        admission_no: st.admission_no || "",
        class_level_id: h.class_level_id,
        sub_class_level_id: h.sub_class_level_id || null,
      };
    });
};

// subjects the signed-in teacher teaches in a class (for the normal / class teacher view)
const mySubjects = async (access, classId) => {
  const mine = access.teaches.filter((t) => t.class_level_id === classId);
  const subs = mine.length ? await db.subject.findAll({ where: { id: [...new Set(mine.map((t) => t.subject_id))] } }) : [];
  const nameOf = Object.fromEntries(subs.map((x) => [x.id, x.subject_name]));
  return mine.map((t) => ({ subject_id: t.subject_id, name: nameOf[t.subject_id] || "Subject", sub_class_level_id: t.sub_class_level_id }));
};

const tally = (list) => ({
  total: list.length,
  male: list.filter((s) => s.gender === "MALE").length,
  female: list.filter((s) => s.gender === "FEMALE").length,
});

// GET /overview -> every class of the school with its mode and head-counts
exports.getOverview = async (req, res) => {
  try {
    const school_id = schoolOf(req);
    const access = await loadAccess(req);
    let classes = await ClassLevel.findAll({ where: { school_id }, order: [["prefix", "ASC"], ["level_number", "ASC"]] });
    // a normal / class teacher only sees the classes that are theirs
    if (!access.admin && !access.staff) classes = classes.filter((c) => access.scope.some((x) => x.class_level_id === c.id));
    const ids = classes.map((c) => c.id);
    const taught = {};
    if (!access.admin && !access.staff) for (const c of classes) taught[c.id] = await mySubjects(access, c.id);
    const subs = ids.length ? await SubClassLevel.findAll({ where: { class_level_id: ids }, order: [["name", "ASC"]] }) : [];
    const students = (await studentsOfClasses(ids)).filter((s) => inScope(access, s.class_level_id, s.sub_class_level_id));

    res.json({
      classes: classes.map((c) => {
        const mine = students.filter((s) => s.class_level_id === c.id);
        const streams = subs.filter((x) => x.class_level_id === c.id);
        return {
          id: c.id,
          prefix: c.prefix,
          level_number: c.level_number,
          label: labelOf(c),
          mode: streams.length ? "SPLIT" : "WHOLE",
          students: tally(mine),
          unassigned: streams.length ? mine.filter((s) => !s.sub_class_level_id).length : 0,
          sub_classes: streams.filter((x) => inScope(access, c.id, x.id)).map((x) => ({ id: x.id, name: x.name, students: tally(mine.filter((s) => s.sub_class_level_id === x.id)) })),
          my_subjects: access.admin || access.staff ? undefined : taught[c.id],
        };
      }),
    });
  } catch (error) {
    sendError(res, error, "Failed to load classes");
  }
};

// GET /details/:class_level_id -> one class with its sub-classes and students
exports.getClassDetails = async (req, res) => {
  try {
    const cl = await ownClass(req, req.params.class_level_id);
    const access = await loadAccess(req);
    if (!inScope(access, cl.id, null)) throw fail(404, "Class level not found");
    const subs = (await SubClassLevel.findAll({ where: { class_level_id: cl.id }, order: [["name", "ASC"]] })).filter((x) => inScope(access, cl.id, x.id));
    const students = (await studentsOfClasses([cl.id])).filter((s) => inScope(access, cl.id, s.sub_class_level_id)).sort((a, b) => a.name.localeCompare(b.name));
    const teachers = await classTeachersOf(cl.id, req.user.school_id);
    const teacherOf = (subId) => {
      const t = teachers.find((x) => (x.sub_class_level_id || null) === subId);
      return t ? { role_id: t.role_id, teacher_id: t.teacher_id, name: t.name } : null;
    };
    res.json({
      class_teacher: teacherOf(null),
      id: cl.id,
      prefix: cl.prefix,
      level_number: cl.level_number,
      label: labelOf(cl),
      mode: subs.length ? "SPLIT" : "WHOLE",
      students: tally(students),
      unassigned: subs.length ? students.filter((s) => !s.sub_class_level_id).length : 0,
      sub_classes: subs.map((x) => ({ id: x.id, name: x.name, class_teacher: teacherOf(x.id), students: tally(students.filter((s) => s.sub_class_level_id === x.id)) })),
      roster: students,
      my_subjects: access.admin || access.staff ? undefined : await mySubjects(access, cl.id),
    });
  } catch (error) {
    sendError(res, error, "Failed to load class");
  }
};

// PUT /assign-stream { class_level_id, sub_class_level_id | null, student_ids: [...] }
// Moves students of ONE class into one of its sub-classes (null = not in a sub-class).
exports.assignStudentsToSubClass = async (req, res) => {
  try {
    const cl = await ownClass(req, req.body.class_level_id);
    const ids = req.body.student_ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 500) throw fail(400, "Choose between 1 and 500 students");

    let sub = null;
    if (req.body.sub_class_level_id) {
      sub = await SubClassLevel.findOne({ where: { id: req.body.sub_class_level_id, class_level_id: cl.id } });
      if (!sub) throw fail(400, "That sub-class does not belong to this class", "BAD_SUBCLASS");
    }
    const unique = [...new Set(ids)];
    const rows = await currentHistory({ class_level_id: cl.id, student_id: unique });
    if (rows.length !== unique.length) throw fail(404, "Some students are not in this class");

    await StudentClassHistory.update(
      { sub_class_level_id: sub ? sub.id : null },
      { where: { id: rows.map((r) => r.id) } }
    );
    res.json({ message: "Students moved", moved: rows.length });
  } catch (error) {
    sendError(res, error, "Failed to move students");
  }
};

// PUT /remove-students { class_level_id, student_ids: [...] }
// Takes students out of this class (they keep their account and stay in the school, just without a class).
exports.removeStudentsFromClass = async (req, res) => {
  try {
    const cl = await ownClass(req, req.body.class_level_id);
    const ids = req.body.student_ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 500) throw fail(400, "Choose between 1 and 500 students");
    const unique = [...new Set(ids)];
    const rows = await currentHistory({ class_level_id: cl.id, student_id: unique });
    if (rows.length !== unique.length) throw fail(404, "Some students are not in this class");
    await StudentClassHistory.destroy({ where: { id: rows.map((r) => r.id) } });
    res.json({ message: "Students removed from the class", removed: rows.length });
  } catch (error) {
    sendError(res, error, "Failed to remove students");
  }
};
