// School admin creates / edits the school's teachers, parents and students.
//
// Rules shared by every handler here:
//  - the school ALWAYS comes from the verified token, never from the request body;
//  - every record looked up by id must belong to that school (otherwise 404);
//  - accounts are created with a temporary password and must_change_password = true, so the
//    person chooses their own password the first time they sign in.
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const db = require("../../models");

const User = db.user;
const Teacher = db.teacher;
const Parent = db.parent;
const Student = db.student;
const ClassLevel = db.class_level;
const SubClassLevel = db.sub_class_level;
const StudentClassHistory = db.student_class_history;

const PROFILE = { TEACHER: Teacher, PARENT: Parent, STUDENT: Student };
const TZ_OFFSET_MS = 3 * 3600 * 1000;

const fail = (status, message, code) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
};
const sendError = (res, e) => {
  // two requests with the same admission number at once: the database index stops the second one
  if (e && e.name === "SequelizeUniqueConstraintError" && /admission/i.test(JSON.stringify(e.fields || e.message))) {
    e = Object.assign(new Error("This admission number is already used in your school"), { status: 409, code: "ADMISSION_TAKEN" });
  }
  return sendErrorPlain(res, e);
};
const sendErrorPlain = (res, e) =>
  res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });

const schoolIdOf = (req) => {
  const id = req.user && req.user.school_id;
  if (!id || req.user.role !== "ADMIN") throw fail(403, "Only a school admin can do this", "FORBIDDEN_ROLE");
  return id;
};

// ---- validation helpers ----------------------------------------------------
const NAME_RE = /^[\p{L}][\p{L}\s'.-]*$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const cleanName = (v, label, required) => {
  const s = String(v ?? "").trim().replace(/\s+/g, " ");
  if (!s) {
    if (required) throw fail(400, `${label} is required`);
    return null;
  }
  if (s.length > 50 || !NAME_RE.test(s)) throw fail(400, `${label} may only contain letters, spaces, apostrophes, dots and hyphens (max 50)`);
  return s;
};
const cleanEmail = (v, required) => {
  const s = String(v ?? "").trim().toLowerCase();
  if (!s) {
    if (required) throw fail(400, "Email is required: it is how this person signs in");
    return null;
  }
  if (s.length > 160 || !EMAIL_RE.test(s)) throw fail(400, "Enter a valid email address");
  return s;
};
const cleanPhone = (v) => {
  const s = String(v ?? "").replace(/[\s-]/g, "");
  if (!s) return null;
  if (!/^\+?\d{9,15}$/.test(s)) throw fail(400, "Phone must be 9 to 15 digits, e.g. 0712345678 or +255712345678");
  return s;
};
const cleanGender = (v) => {
  const s = String(v ?? "").trim().toUpperCase();
  if (!["MALE", "FEMALE"].includes(s)) throw fail(400, "Gender must be Male or Female");
  return s;
};
const cleanPassword = (v) => {
  const s = String(v ?? "");
  if (s.length < 8 || s.length > 72) throw fail(400, "Temporary password must be 8 to 72 characters");
  return s;
};
const parseDay = (v) => {
  const s = String(v ?? "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + "T00:00:00.000Z");
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? null : d;
};
const todayTz = () => new Date(Date.now() + TZ_OFFSET_MS).toISOString().slice(0, 10);

// Name fields every role has.
const personFields = (b, { emailRequired }) => ({
  first_name: cleanName(b.first_name, "First name", true),
  middle_name: cleanName(b.middle_name, "Middle name", false),
  last_name: cleanName(b.last_name, "Last name", true),
  gender: cleanGender(b.gender),
  phone: cleanPhone(b.phone),
  email: cleanEmail(b.email, emailRequired),
});

// users.username is UNIQUE and NOT NULL: two people called "John Mushi" must both fit.
async function uniqueUsername(first, last, email, t) {
  const base = (email || `${first}.${last}`).toLowerCase().replace(/[^\p{L}\p{N}@._-]+/gu, ".").slice(0, 60);
  let name = base;
  for (let i = 2; i < 500; i++) {
    if (!(await User.findOne({ where: { username: name }, transaction: t }))) return name;
    name = `${base}.${i}`;
  }
  return `${base}.${crypto.randomBytes(3).toString("hex")}`;
}

async function assertEmailFree(email, exceptUserId, t) {
  if (!email) return;
  const clash = await User.findOne({ where: { email }, transaction: t });
  if (clash && clash.id !== exceptUserId) throw fail(409, "Another account already uses this email", "EMAIL_TAKEN");
}

// ---- school-scoped lookups ---------------------------------------------------
const findPerson = async (role, userId, schoolId, t) => {
  const user = await User.findOne({ where: { id: userId, role, school_id: schoolId }, attributes: { exclude: ["password"] }, transaction: t });
  if (!user) throw fail(404, "Not found");
  const profile = await PROFILE[role].findOne({ where: { user_id: user.id }, transaction: t });
  if (!profile) throw fail(404, "Not found");
  return { user, profile };
};

const parentInSchool = async (parentId, schoolId, t) => {
  const p = await Parent.findOne({
    where: { id: parentId },
    include: [{ model: User, required: true, attributes: ["id", "school_id"], where: { school_id: schoolId } }],
    transaction: t,
  });
  if (!p) throw fail(400, "Choose a parent from your school", "BAD_PARENT");
  return p;
};

// A class either works as a whole class (no sub-classes) or is split into sub-classes.
// In a split class every student must be in one, except a student who was already in that
// class before it was split (allowUnplaced), so editing their phone number is not blocked.
const classInSchool = async (classId, subId, schoolId, t, { allowUnplaced = false } = {}) => {
  const cl = await ClassLevel.findOne({ where: { id: classId || null, school_id: schoolId }, transaction: t });
  if (!cl) throw fail(400, "Choose a class from your school", "BAD_CLASS");
  let sub = null;
  if (subId) {
    sub = await SubClassLevel.findOne({ where: { id: subId, class_level_id: cl.id }, transaction: t });
    if (!sub) throw fail(400, "That sub-class does not belong to the chosen class", "BAD_STREAM");
  } else if (!allowUnplaced) {
    const split = await SubClassLevel.count({ where: { class_level_id: cl.id }, transaction: t });
    if (split) throw fail(400, `${label(cl)} is split into sub-classes: choose one`, "SUBCLASS_REQUIRED");
  }
  return { cl, sub };
};

// Admission numbers are unique inside one school (two schools may both have 2026/0001).
async function admissionTaken(schoolId, admissionNo, exceptStudentId, t) {
  const rows = await Student.findAll({
    where: { admission_no: admissionNo, ...(exceptStudentId ? { id: { [Op.ne]: exceptStudentId } } : {}) },
    include: [{ model: User, required: true, attributes: ["id"], where: { school_id: schoolId } }],
    transaction: t,
  });
  return rows.length > 0;
}
async function nextAdmissionNo(schoolId, t) {
  const year = todayTz().slice(0, 4);
  const count = await Student.count({ include: [{ model: User, required: true, attributes: [], where: { school_id: schoolId } }], transaction: t });
  for (let n = count + 1; n < count + 1000; n++) {
    const candidate = `${year}/${String(n).padStart(4, "0")}`;
    if (!(await admissionTaken(schoolId, candidate, null, t))) return candidate;
  }
  throw fail(500, "Could not generate an admission number");
}

// What the school takes decides what a student can be: one kind -> that kind, both -> the admin picks.
async function residenceFor(schoolId, value, t, current) {
  const school = await db.school.findByPk(schoolId, { transaction: t });
  let types = school && school.residence_types;
  if (typeof types === "string") { try { types = JSON.parse(types); } catch { types = null; } }
  if (!Array.isArray(types) || !types.length) types = ["DAY"];
  const given = value === undefined || value === null || value === "" ? null : String(value).toUpperCase();
  if (given && !types.includes(given)) throw fail(400, "This school does not offer that (day / boarding)", "RESIDENCE_NOT_OFFERED");
  if (types.length === 1) return types[0];
  const v = value === undefined || value === null || value === "" ? current || "DAY" : String(value).toUpperCase();
  if (!types.includes(v)) throw fail(400, "Choose day scholar or boarder", "RESIDENCE_NOT_OFFERED");
  return v;
}

const label = (cl) => `${cl.prefix === "FORM" ? "Form" : "Grade"} ${cl.level_number}`;

// ---- create ------------------------------------------------------------------
const createPerson = (role) => async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const b = req.body || {};
    const fields = personFields(b, { emailRequired: role !== "STUDENT" });

    // A student without an email cannot sign in, so there is no password to set for them.
    const canLogin = !!fields.email;
    const tempPassword = canLogin ? cleanPassword(b.temp_password) : null;

    const result = await db.sequelize.transaction(async (t) => {
      await assertEmailFree(fields.email, null, t);

      const profileData = {};
      let klass = null;
      let academicYear = null;
      if (role === "STUDENT") {
        const dob = parseDay(b.date_of_birth);
        if (!dob) throw fail(400, "Date of birth is required (YYYY-MM-DD)");
        const iso = dob.toISOString().slice(0, 10);
        if (iso > todayTz()) throw fail(400, "Date of birth cannot be in the future");
        if (iso < "1990-01-01") throw fail(400, "Check the date of birth: it is too far in the past");
        profileData.date_of_birth = dob;

        klass = await classInSchool(b.class_level_id, b.sub_class_level_id || null, schoolId, t);
        academicYear = b.academic_year === undefined || b.academic_year === "" ? Number(todayTz().slice(0, 4)) : Number(b.academic_year);
        if (!Number.isInteger(academicYear) || academicYear < 2000 || academicYear > 2100) throw fail(400, "Academic year must be between 2000 and 2100");

        if (b.parent_id) profileData.parent_id = (await parentInSchool(b.parent_id, schoolId, t)).id;
        profileData.residence = await residenceFor(schoolId, b.residence, t);

        const adm = String(b.admission_no ?? "").trim();
        if (adm.length > 50) throw fail(400, "Admission number is too long (max 50)");
        profileData.admission_no = adm || (await nextAdmissionNo(schoolId, t));
        if (adm && (await admissionTaken(schoolId, adm, null, t))) throw fail(409, "This admission number is already used in your school", "ADMISSION_TAKEN");
      }

      const password = await bcrypt.hash(canLogin ? tempPassword : crypto.randomBytes(24).toString("hex"), 10);
      const user = await User.create(
        {
          username: await uniqueUsername(fields.first_name, fields.last_name, fields.email, t),
          ...fields,
          password,
          role,
          school_id: schoolId,
          status: true, // created by the school admin, so active straight away
          must_change_password: canLogin,
        },
        { transaction: t }
      );
      const profile = await PROFILE[role].create({ user_id: user.id, ...profileData }, { transaction: t });

      if (role === "STUDENT") {
        await StudentClassHistory.create(
          {
            student_id: profile.id,
            class_level_id: klass.cl.id,
            sub_class_level_id: klass.sub ? klass.sub.id : null,
            academic_year: academicYear,
            status: "CURRENT",
          },
          { transaction: t }
        );
      }
      return { user, profile };
    });

    res.status(201).json({
      message: `${role[0]}${role.slice(1).toLowerCase()} created`,
      person: {
        id: result.user.id,
        profile_id: result.profile.id,
        first_name: result.user.first_name,
        last_name: result.user.last_name,
        email: result.user.email,
        role,
        admission_no: result.profile.admission_no || undefined,
        can_login: canLogin,
      },
    });
  } catch (e) {
    sendError(res, e);
  }
};

// ---- read one (for the edit form) ---------------------------------------------
const getPerson = (role) => async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const { user, profile } = await findPerson(role, req.params.userId, schoolId);
    const out = {
      id: user.id,
      first_name: user.first_name,
      middle_name: user.middle_name || "",
      last_name: user.last_name,
      email: user.email || "",
      phone: user.phone || "",
      gender: user.gender,
      status: user.status,
      must_change_password: !!user.must_change_password,
    };
    if (role === "STUDENT") {
      const hist = await StudentClassHistory.findOne({ where: { student_id: profile.id, status: "CURRENT" }, order: [["academic_year", "DESC"]] });
      Object.assign(out, {
        profile_id: profile.id,
        date_of_birth: profile.date_of_birth ? new Date(profile.date_of_birth).toISOString().slice(0, 10) : "",
        admission_no: profile.admission_no || "",
        parent_id: profile.parent_id || "",
        residence: profile.residence || "DAY",
        class_level_id: hist ? hist.class_level_id || "" : "",
        sub_class_level_id: hist ? hist.sub_class_level_id || "" : "",
        academic_year: hist ? hist.academic_year : Number(todayTz().slice(0, 4)),
      });
    }
    res.json(out);
  } catch (e) {
    sendError(res, e);
  }
};

// ---- update ---------------------------------------------------------------------
const updatePerson = (role) => async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const b = req.body || {};
    await db.sequelize.transaction(async (t) => {
      const { user, profile } = await findPerson(role, req.params.userId, schoolId, t);
      const hasLoginNow = !!user.email;
      const fields = personFields({ ...b }, { emailRequired: role !== "STUDENT" });
      await assertEmailFree(fields.email, user.id, t);

      const updates = { ...fields };
      if (b.temp_password) {
        if (!fields.email) throw fail(400, "Add an email before setting a password");
        updates.password = await bcrypt.hash(cleanPassword(b.temp_password), 10);
        updates.must_change_password = true;
      } else if (fields.email && !hasLoginNow) {
        // A student just got an email: they need a password to be able to sign in.
        throw fail(400, "Set a temporary password so this person can sign in", "PASSWORD_NEEDED");
      }
      await user.update(updates, { transaction: t });

      if (role === "STUDENT") {
        const pUp = {};
        const dob = parseDay(b.date_of_birth);
        if (!dob) throw fail(400, "Date of birth is required (YYYY-MM-DD)");
        const iso = dob.toISOString().slice(0, 10);
        if (iso > todayTz()) throw fail(400, "Date of birth cannot be in the future");
        if (iso < "1990-01-01") throw fail(400, "Check the date of birth: it is too far in the past");
        pUp.date_of_birth = dob;
        pUp.parent_id = b.parent_id ? (await parentInSchool(b.parent_id, schoolId, t)).id : null;
        pUp.residence = await residenceFor(schoolId, b.residence, t, profile.residence);
        const adm = String(b.admission_no ?? "").trim();
        if (adm) {
          if (adm.length > 50) throw fail(400, "Admission number is too long (max 50)");
          if (await admissionTaken(schoolId, adm, profile.id, t)) throw fail(409, "This admission number is already used in your school", "ADMISSION_TAKEN");
          pUp.admission_no = adm;
        }
        await profile.update(pUp, { transaction: t });

        const hist = await StudentClassHistory.findOne({ where: { student_id: profile.id, status: "CURRENT" }, order: [["academic_year", "DESC"]], transaction: t });
        const unchangedUnplaced = !!hist && !hist.sub_class_level_id && String(hist.class_level_id) === String(b.class_level_id);
        const { cl, sub } = await classInSchool(b.class_level_id, b.sub_class_level_id || null, schoolId, t, { allowUnplaced: unchangedUnplaced });
        if (hist) await hist.update({ class_level_id: cl.id, sub_class_level_id: sub ? sub.id : null }, { transaction: t });
        else
          await StudentClassHistory.create(
            { student_id: profile.id, class_level_id: cl.id, sub_class_level_id: sub ? sub.id : null, academic_year: Number(todayTz().slice(0, 4)), status: "CURRENT" },
            { transaction: t }
          );
      }
    });
    res.json({ message: "Saved" });
  } catch (e) {
    sendError(res, e);
  }
};

// ---- options for the student form -------------------------------------------------
exports.studentFormOptions = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const levels = await ClassLevel.findAll({
      where: { school_id: schoolId },
      order: [["prefix", "ASC"], ["level_number", "ASC"]],
    });
    const subs = levels.length ? await SubClassLevel.findAll({ where: { class_level_id: levels.map((l) => l.id) }, order: [["name", "ASC"]] }) : [];
    const parents = await Parent.findAll({
      include: [{ model: User, required: true, attributes: ["first_name", "middle_name", "last_name", "email", "phone"], where: { school_id: schoolId } }],
    });
    const school = await db.school.findByPk(schoolId);
    let residenceTypes = school && school.residence_types;
    if (typeof residenceTypes === "string") { try { residenceTypes = JSON.parse(residenceTypes); } catch { residenceTypes = null; } }
    res.json({
      residence_types: Array.isArray(residenceTypes) && residenceTypes.length ? residenceTypes : ["DAY"],
      academic_year: Number(todayTz().slice(0, 4)),
      class_levels: levels.map((l) => ({
        id: l.id,
        label: label(l),
        streams: subs.filter((s) => s.class_level_id === l.id).map((s) => ({ id: s.id, name: s.name })),
      })),
      parents: parents
        .map((p) => {
          const u = p.reg_user || p.user || {};
          return { id: p.id, name: [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" "), email: u.email || "", phone: u.phone || "" };
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    });
  } catch (e) {
    sendError(res, e);
  }
};

exports.createTeacher = createPerson("TEACHER");
exports.createParent = createPerson("PARENT");
exports.createStudent = createPerson("STUDENT");
exports.getTeacher = getPerson("TEACHER");
exports.getParent = getPerson("PARENT");
exports.getStudent = getPerson("STUDENT");
exports.updateTeacher = updatePerson("TEACHER");
exports.updateParent = updatePerson("PARENT");
exports.updateStudent = updatePerson("STUDENT");

// ---- linking students to a parent ---------------------------------------------------
// A student has one parent record (reg_students.parent_id); a parent can have many students.
const studentRows = async (schoolId, where) => {
  const students = await Student.findAll({
    where,
    include: [{ model: User, required: true, attributes: ["first_name", "middle_name", "last_name"], where: { school_id: schoolId } }],
  });
  const ids = students.map((s) => s.id);
  const hist = ids.length ? await StudentClassHistory.findAll({ where: { student_id: ids, status: "CURRENT" }, order: [["academic_year", "ASC"]] }) : [];
  const classes = hist.length ? await ClassLevel.findAll({ where: { id: [...new Set(hist.map((h) => h.class_level_id).filter(Boolean))] } }) : [];
  const subs = hist.length ? await SubClassLevel.findAll({ where: { id: [...new Set(hist.map((h) => h.sub_class_level_id).filter(Boolean))] } }) : [];
  return students
    .map((s) => {
      const u = s.reg_user || s.user || {};
      const h = hist.filter((x) => x.student_id === s.id).pop(); // latest year wins
      const cl = h && classes.find((c) => c.id === h.class_level_id);
      const sub = h && subs.find((c) => c.id === h.sub_class_level_id);
      return {
        id: s.id,
        parent_id: s.parent_id || null,
        name: [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" "),
        admission_no: s.admission_no || "",
        class_label: cl ? `${label(cl)}${sub ? " " + sub.name : ""}` : "Not in a class",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
};

// GET /api/parent/user/:userId/children -> this parent's students + students that could be added
exports.getParentChildren = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const { profile } = await findPerson("PARENT", req.params.userId, schoolId);
    const all = await studentRows(schoolId, {});
    const parents = await Parent.findAll({ include: [{ model: User, required: true, attributes: ["first_name", "last_name"], where: { school_id: schoolId } }] });
    const parentName = (id) => {
      const p = parents.find((x) => x.id === id);
      const u = p && (p.reg_user || p.user);
      return u ? `${u.first_name} ${u.last_name}` : null;
    };
    res.json({
      parent_id: profile.id,
      children: all.filter((s) => s.parent_id === profile.id),
      available: all.filter((s) => s.parent_id !== profile.id).map((s) => ({ ...s, current_parent: s.parent_id ? parentName(s.parent_id) : null })),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/parent/children { parent_id (profile id), student_id } (moves the student if linked elsewhere)
exports.linkChild = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const b = req.body || {};
    const parent = await parentInSchool(b.parent_id, schoolId);
    const [stu] = await studentRows(schoolId, { id: b.student_id || null });
    if (!stu) throw fail(404, "Student not found", "BAD_STUDENT");
    await Student.update({ parent_id: parent.id }, { where: { id: stu.id } });
    res.json({ message: "Student linked" });
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/parent/children/:studentId
exports.unlinkChild = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const [stu] = await studentRows(schoolId, { id: req.params.studentId });
    if (!stu) throw fail(404, "Student not found", "BAD_STUDENT");
    await Student.update({ parent_id: null }, { where: { id: stu.id } });
    res.json({ message: "Student unlinked" });
  } catch (e) {
    sendError(res, e);
  }
};
