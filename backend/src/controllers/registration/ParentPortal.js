// What a signed-in parent can see about their OWN children (reg_students.parent_id): fees,
// exam report cards. The school calendar is the normal read-only /api/calendar.
// Every handler first proves the student belongs to this parent; nothing here can write.
const db = require("../../models");
const fees = require("../finance/StudentFees");
const academic = require("../results/Academic");

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const isUuid = (v) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

const parentOf = async (req) => {
  const schoolId = req.user && req.user.school_id;
  if (!schoolId || req.user.role !== "PARENT") throw fail(403, "Only a parent can use this page", "FORBIDDEN_ROLE");
  const parent = await db.parent.findOne({ where: { user_id: req.user.id } });
  if (!parent) throw fail(403, "Your parent record was not found. Ask the school.", "NO_PARENT");
  return { parent, schoolId };
};
const myStudents = async (req) => {
  const { parent, schoolId } = await parentOf(req);
  return { schoolId, students: await db.student.findAll({ where: { parent_id: parent.id, school_id: schoolId } }) };
};
const ownChild = async (req) => {
  const { schoolId, students } = await myStudents(req);
  if (!isUuid(req.params.id)) throw fail(404, "Student not found", "NOT_FOUND");
  const s = students.find((x) => x.id === req.params.id);
  if (!s) throw fail(404, "Student not found", "NOT_FOUND");
  return { schoolId, student: s };
};
exports.ownsStudent = async (req, studentId) => {
  const { students } = await myStudents(req);
  return students.some((s) => s.id === studentId);
};

// GET /api/parent/portal/children[?year=]  -> my children with class and fee balance
exports.children = async (req, res) => {
  try {
    const { schoolId, students } = await myStudents(req);
    const year = fees._internal.asYear(req.query.year);
    const { structure_missing, rows } = students.length ? await fees.yearRows(schoolId, year) : { structure_missing: false, rows: [] };
    const byId = Object.fromEntries(rows.map((r) => [r.student_id, r]));
    const users = students.length ? await db.user.findAll({ where: { id: students.map((s) => s.user_id).filter(Boolean) } }) : [];
    const uById = Object.fromEntries(users.map((u) => [u.id, u]));
    const school = await db.school.findByPk(schoolId);
    const list = students.map((s) => {
      const r = byId[s.id];
      const u = uById[s.user_id];
      return {
        id: s.id,
        name: r ? r.name : u ? [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ") : "Student",
        admission_no: s.admission_no || "",
        residence: s.residence || "DAY",
        class_label: r ? r.class_label : null,
        fees: r ? { total: r.total, paid: r.paid, balance: r.balance, status: r.status, overdue: r.overdue } : null,
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
    const sum = list.reduce((a, c) => (c.fees ? { total: a.total + c.fees.total, paid: a.paid + c.fees.paid, balance: a.balance + c.fees.balance } : a), { total: 0, paid: 0, balance: 0 });
    res.json({ year, school: school ? school.school_name : "", structure_missing, children: list, summary: sum });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/parent/portal/children/:id/fees?year=  -> the fee statement of my child
exports.fees = async (req, res) => {
  try {
    await ownChild(req);
    return fees.getStatement(req, res);
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/parent/portal/children/:id/report?exam_year=  -> my child's report cards
exports.report = async (req, res) => {
  try {
    await ownChild(req);
    return academic.studentReport(req, res);
  } catch (e) {
    sendError(res, e);
  }
};
