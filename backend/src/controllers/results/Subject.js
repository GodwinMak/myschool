// A school's subjects, per level. Each is either picked from NECTA's list for that level
// (PSLE / CSEE / ACSEE: code and name locked) or custom. The school always comes from the
// verified token; only the school admin changes anything.
const db = require("../../models");
const { NECTA_SUBJECTS } = require("../../config/nectaSubjects");
const { PRESETS } = require("../../config/gradingPresets");

const Subject = db.subject;
const School = db.school;
const GradeFormat = db.school_grade_format;

const LEVELS = ["PRIMARY", "O-Level", "A-Level"];
const LEVEL_LABEL = { PRIMARY: "Primary", "O-Level": "O-Level", "A-Level": "A-Level" };

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });

const schoolIdOf = (req) => {
  const id = req.user && req.user.school_id;
  if (!id || req.user.role !== "ADMIN") throw fail(403, "Only a school admin can do this", "FORBIDDEN_ROLE");
  return id;
};
// Reading is open to every user of the school (teachers pick subjects too).
const readSchoolId = (req) => {
  const id = req.user && req.user.school_id;
  if (!id) throw fail(403, "This belongs to a school account", "FORBIDDEN_ROLE");
  return id;
};

const levelsOf = (school) => {
  let v = school.school_levels;
  if (!Array.isArray(v)) {
    try {
      v = JSON.parse(v || "[]");
    } catch {
      v = [];
    }
  }
  return LEVELS.filter((l) => v.includes(l));
};
const ownLevel = async (schoolId, level) => {
  if (!LEVELS.includes(level)) throw fail(400, "Choose a school level", "BAD_LEVEL");
  const school = await School.findByPk(schoolId);
  if (!school || !levelsOf(school).includes(level)) throw fail(400, "Your school does not offer this level", "BAD_LEVEL");
};

const NAME_RE = /^[\p{L}\p{N}][\p{L}\p{N}\s&.,'()/-]*$/u;
const cleanName = (v) => {
  const s = String(v ?? "").trim().replace(/\s+/g, " ");
  if (s.length < 2 || s.length > 100 || !NAME_RE.test(s)) throw fail(400, "Subject name must be 2 to 100 characters (letters, numbers, spaces and & . , ' ( ) / -)", "BAD_NAME");
  return s;
};
const cleanCode = (v) => {
  const s = String(v ?? "").trim().toUpperCase();
  if (!s) return null;
  if (!/^[A-Z0-9_-]{1,20}$/.test(s)) throw fail(400, "Code may only use letters, numbers, - and _ (max 20)", "BAD_CODE");
  return s;
};

// "NECTA" when the level's saved grading scale is exactly the NECTA one, "CUSTOM" when the
// school wrote its own, "NONE" when no scale is saved yet.
const gradingModeOf = async (schoolId, level) => {
  const rows = await GradeFormat.findAll({ where: { school_id: schoolId, school_level: level } });
  if (!rows.length) return "NONE";
  const preset = Object.values(PRESETS).find((p) => p.school_level === level);
  if (!preset || rows.length !== preset.bands.length) return "CUSTOM";
  const same = preset.bands.every(([g, s, e, pts]) => rows.some((r) => r.grade === g && Number(r.start_value) === s && Number(r.end_value) === e && Number(r.points) === Number(pts)));
  return same ? "NECTA" : "CUSTOM";
};

const shape = (s) => ({ id: s.id, name: s.subject_name, code: s.subject_code || "", source: s.source, school_level: s.school_level });

// GET /api/subject/overview
exports.getOverview = async (req, res) => {
  try {
    const schoolId = readSchoolId(req);
    const school = await School.findByPk(schoolId);
    if (!school) throw fail(404, "School not found");
    const all = await Subject.findAll({ where: { school_id: schoolId }, order: [["subject_name", "ASC"]] });
    const levels = [];
    for (const level of levelsOf(school)) {
      const mine = all.filter((s) => s.school_level === level);
      const catalog = NECTA_SUBJECTS[level];
      const have = new Set(mine.filter((s) => s.source === "NECTA").map((s) => s.subject_code));
      levels.push({
        school_level: level,
        label: LEVEL_LABEL[level],
        grading: await gradingModeOf(schoolId, level),
        necta: { exam: catalog.exam, title: catalog.title, subjects: catalog.subjects.map(([code, name]) => ({ code, name, added: have.has(code) })) },
        subjects: mine.map(shape),
      });
    }
    res.json({ levels });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/subject/necta { school_level, codes?: string[] , all?: boolean }
exports.addNecta = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const b = req.body || {};
    await ownLevel(schoolId, b.school_level);
    const catalog = NECTA_SUBJECTS[b.school_level].subjects;
    const wanted = b.all ? catalog.map(([c]) => c) : Array.isArray(b.codes) ? b.codes.map(String) : [];
    if (!wanted.length) throw fail(400, "Choose at least one subject", "NOTHING_CHOSEN");
    const unknown = wanted.filter((c) => !catalog.some(([code]) => code === c));
    if (unknown.length) throw fail(400, `Not a NECTA subject for this level: ${unknown.join(", ")}`, "BAD_NECTA_CODE");
    const existing = await Subject.findAll({ where: { school_id: schoolId, school_level: b.school_level } });
    let added = 0;
    for (const [code, name] of catalog) {
      if (!wanted.includes(code)) continue;
      const clash = existing.find((s) => s.subject_code === code || s.subject_name.toLowerCase() === name.toLowerCase());
      if (clash) continue; // already there (NECTA or a custom one with that name/code): never duplicate
      await Subject.create({ school_id: schoolId, school_level: b.school_level, subject_name: name, subject_code: code, source: "NECTA" });
      added++;
    }
    res.status(201).json({ added, message: added ? `${added} NECTA subject${added === 1 ? "" : "s"} added` : "Those subjects are already added" });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/subject { school_level, subject_name, subject_code? }  -> a custom subject
exports.addCustom = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const b = req.body || {};
    await ownLevel(schoolId, b.school_level);
    const name = cleanName(b.subject_name);
    const code = cleanCode(b.subject_code);
    await assertFree(schoolId, b.school_level, name, code, null);
    const s = await Subject.create({ school_id: schoolId, school_level: b.school_level, subject_name: name, subject_code: code, source: "CUSTOM" });
    res.status(201).json(shape(s));
  } catch (e) {
    sendError(res, e);
  }
};

async function assertFree(schoolId, level, name, code, exceptId) {
  const rows = await Subject.findAll({ where: { school_id: schoolId, school_level: level } });
  for (const r of rows) {
    if (r.id === exceptId) continue;
    if (r.subject_name.toLowerCase() === name.toLowerCase()) throw fail(409, `${name} is already in this level`, "NAME_TAKEN");
    if (code && r.subject_code === code) throw fail(409, `The code ${code} is already used by ${r.subject_name}`, "CODE_TAKEN");
  }
}

const ownSubject = async (req) => {
  const schoolId = schoolIdOf(req);
  const s = await Subject.findOne({ where: { id: req.params.id, school_id: schoolId } });
  if (!s) throw fail(404, "Subject not found");
  return { schoolId, s };
};

// PUT /api/subject/:id  (custom subjects only: NECTA ones are fixed by the ministry)
exports.updateSubject = async (req, res) => {
  try {
    const { schoolId, s } = await ownSubject(req);
    if (s.source === "NECTA") throw fail(400, "A NECTA subject cannot be renamed. Remove it and add a custom subject instead.", "NECTA_LOCKED");
    const name = cleanName(req.body && req.body.subject_name);
    const code = cleanCode(req.body && req.body.subject_code);
    await assertFree(schoolId, s.school_level, name, code, s.id);
    await s.update({ subject_name: name, subject_code: code });
    res.json(shape(s));
  } catch (e) {
    sendError(res, e);
  }
};

// Tables that point at a subject; a subject in use is never deleted from under them.
const USERS_OF_SUBJECT = ["res_exams", "res_class_subjects", "res_subject_class_levels", "res_subject_grades"];
const inUse = async (id) => {
  for (const table of USERS_OF_SUBJECT) {
    try {
      const [rows] = await db.sequelize.query(`SELECT COUNT(*) AS n FROM ${table} WHERE subject_id = ?`, { replacements: [id] });
      if (Number(rows[0].n) > 0) return true;
    } catch {
      /* table not created yet: nothing can be using it */
    }
  }
  return false;
};

// DELETE /api/subject/:id
exports.deleteSubject = async (req, res) => {
  try {
    const { s } = await ownSubject(req);
    if (await inUse(s.id)) throw fail(409, `${s.subject_name} is already given to classes, or has teachers, exams or results attached, so it cannot be removed`, "SUBJECT_IN_USE");
    await s.destroy();
    res.json({ message: "Subject removed" });
  } catch (e) {
    sendError(res, e);
  }
};
