// Exam types: no built-in ones. Each school creates the kinds of exam it holds (Monthly Test, Mid-term, ...).
const db = require("../../models");

const ExamType = db.exam_type;
const Exam = db.exam;

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const schoolOf = (req, write) => {
  const id = req.user && req.user.school_id;
  if (!id || (write && !["ADMIN", "TEACHER"].includes(req.user.role)) || (!write && !["ADMIN", "TEACHER"].includes(req.user.role))) throw fail(403, write ? "Only a school admin can do this" : "Only school staff can see exam types", "FORBIDDEN_ROLE");
  return id;
};
const cleanName = (v) => {
  const n = String(v ?? "").trim().replace(/\s+/g, " ");
  if (n.length < 2 || n.length > 60) throw fail(400, "Exam type name must be 2 to 60 characters", "BAD_NAME");
  return n;
};

const listTypes = async (schoolId) => {
  const types = await ExamType.findAll({ where: { school_id: schoolId } });
  const used = await Exam.findAll({ where: { school_id: schoolId }, attributes: ["exam_type_id"] });
  const count = {};
  used.forEach((e) => (count[e.exam_type_id] = (count[e.exam_type_id] || 0) + 1));
  return types
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((t) => ({ id: t.id, name: t.name, is_default: t.is_default, exams: count[t.id] || 0 }));
};

exports.list = async (req, res) => {
  try {
    res.json({ types: await listTypes(schoolOf(req, false)) });
  } catch (e) {
    sendError(res, e);
  }
};

exports.create = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const name = cleanName(req.body && req.body.name);
      const all = await ExamType.findAll({ where: { school_id: schoolId } });
    if (all.some((t) => t.name.toLowerCase() === name.toLowerCase())) throw fail(409, "This exam type already exists", "DUPLICATE");
    const t = await ExamType.create({ school_id: schoolId, name, is_default: false });
    res.status(201).json({ message: "Exam type added", type: { id: t.id, name: t.name, is_default: false, exams: 0 } });
  } catch (e) {
    sendError(res, e);
  }
};

const own = async (req, schoolId) => {
  const t = await ExamType.findOne({ where: { id: req.params.id, school_id: schoolId } });
  if (!t) throw fail(404, "Exam type not found", "NOT_FOUND");
  return t;
};

exports.update = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const t = await own(req, schoolId);
    const name = cleanName(req.body && req.body.name);
    const all = await ExamType.findAll({ where: { school_id: schoolId } });
    if (all.some((x) => x.id !== t.id && x.name.toLowerCase() === name.toLowerCase())) throw fail(409, "This exam type already exists", "DUPLICATE");
    await t.update({ name });
    res.json({ message: "Exam type renamed" });
  } catch (e) {
    sendError(res, e);
  }
};

exports.remove = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const t = await own(req, schoolId);
    const used = await Exam.count({ where: { exam_type_id: t.id } });
    if (used) throw fail(409, `${used} exam${used === 1 ? " uses" : "s use"} this type, so it cannot be removed`, "TYPE_IN_USE");
    await t.destroy();
    res.json({ message: "Exam type removed" });
  } catch (e) {
    sendError(res, e);
  }
};

exports.listTypes = listTypes;
