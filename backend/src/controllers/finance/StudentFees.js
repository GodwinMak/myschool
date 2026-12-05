const { Op } = require("sequelize");
const db = require("../../models");
const { loadFinanceRules } = require("./Settings");
const { levelOfClass, classLabel } = require("../../utils/subjectGroups");
const { buildCharges, allocate, summary, readStructure, parse, eatToday, money } = require("../../utils/feeStatement");

const Student = db.student;
const User = db.user;
const ClassLevel = db.class_level;
const History = db.student_class_history;
const Account = db.student_fee_account;
const Payment = db.fee_payment;
const Structure = db.fin_fee_structure;

const fail = (status, message, code) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
};
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.message || e.error });

const asYear = (v) => {
  const y = Number(v ?? new Date().getFullYear());
  if (!Number.isInteger(y) || y < 2000 || y > 2100) throw fail(400, "year must be between 2000 and 2100", "BAD_YEAR");
  return y;
};
const nameOf = (u) => [u?.first_name, u?.middle_name, u?.last_name].filter(Boolean).join(" ") || u?.username || "Student";
const toCents = (v) => Math.round(Number(v || 0) * 100);

// the class the student is in for that year (history row of the year, else the current one)
const classOf = async (studentIds, year, schoolId) => {
  if (!studentIds.length) return {};
  const rows = await History.findAll({ where: { student_id: { [Op.in]: studentIds } } });
  const classes = await ClassLevel.findAll({ where: { school_id: schoolId } });
  const byId = Object.fromEntries(classes.map((c) => [c.id, { id: c.id, label: classLabel(c), level: levelOfClass(c) }]));
  const pick = {};
  for (const r of rows) {
    if (!r.class_level_id || !byId[r.class_level_id]) continue;
    const exact = r.academic_year === year;
    const cur = r.status === "CURRENT" && !r.academic_year;
    const cur2 = r.status === "CURRENT";
    const score = exact ? 3 : cur ? 2 : cur2 ? 1 : 0;
    if (score && (!pick[r.student_id] || score > pick[r.student_id].score)) pick[r.student_id] = { score, cls: byId[r.class_level_id] };
  }
  return Object.fromEntries(Object.entries(pick).map(([k, v]) => [k, v.cls]));
};

const loadStructure = async (schoolId, year) => readStructure(await Structure.findOne({ where: { school_id: schoolId, academic_year: year } }));

// the statement of one student for one year
async function statementFor({ student, user, cls, structure, account, payments, today }) {
  const selected = parse(account?.optional_items, {}) || {};
  const charges = buildCharges(structure, cls, selected, student.residence || "DAY");
  const paid = payments.reduce((a, p) => a + toCents(p.amount_paid), 0);
  const allocated = allocate(charges, payments.map((p) => ({ cents: toCents(p.amount_paid), applies_to: p.applies_to || null })), today);
  return { student, user, cls, selected, allocated, ...summary(allocated), paid_cents: paid };
}

// every student with a class that year, with what they owe and have paid (used by the list and the dashboard)
async function yearRows(schoolId, year) {
  const structure = await loadStructure(schoolId, year);
  if (!structure) return { structure_missing: true, rows: [] };
  const students = await Student.findAll({ where: { school_id: schoolId } });
  const ids = students.map((s) => s.id);
  const [users, clsMap, accounts] = await Promise.all([
    User.findAll({ where: { id: { [Op.in]: students.map((s) => s.user_id).filter(Boolean) } } }),
    classOf(ids, year, schoolId),
    ids.length ? Account.findAll({ where: { student_id: { [Op.in]: ids }, academic_year: year } }) : [],
  ]);
  const payments = accounts.length ? await Payment.findAll({ where: { student_fee_account_id: { [Op.in]: accounts.map((a) => a.id) } } }) : [];
  const uById = Object.fromEntries(users.map((u) => [u.id, u]));
  const accOf = Object.fromEntries(accounts.map((a) => [a.student_id, a]));
  const payOf = {};
  for (const p of payments) (payOf[p.student_fee_account_id] ||= []).push(p);
  const today = eatToday();

  const rows = [];
  for (const s of students) {
    const cls = clsMap[s.id];
    if (!cls) continue;
    const acc = accOf[s.id];
    const st = await statementFor({ student: s, user: uById[s.user_id], cls, structure, account: acc, payments: acc ? payOf[acc.id] || [] : [], today });
    rows.push({
      student_id: s.id,
      name: nameOf(uById[s.user_id]),
      admission_no: s.admission_no,
      class_id: cls.id,
      class_label: cls.label,
      residence: s.residence || "DAY",
      total: st.total / 100,
      paid: st.paid / 100,
      balance: st.balance / 100,
      status: st.status,
      overdue: st.overdue,
    });
  }
  rows.sort((a, b) => a.class_label.localeCompare(b.class_label, undefined, { numeric: true }) || a.name.localeCompare(b.name));
  return { structure_missing: false, rows };
}

// expected = what the fee structure says the students owe; outstanding = expected - collected
const totalsOf = (rows) => {
  const expected = rows.reduce((a, r) => a + r.total, 0);
  const collected = rows.reduce((a, r) => a + r.paid, 0);
  return { expected, collected, outstanding: Math.max(0, expected - collected), with_balance: rows.filter((r) => r.balance > 0).length };
};

// GET /api/finance/students?year=
exports.listStudents = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can view student fees", "NO_SCHOOL");
    const year = asYear(req.query.year);
    const { structure_missing, rows } = await yearRows(schoolId, year);
    res.json({ year, structure_missing, students: rows, summary: totalsOf(rows) });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/finance/students/:id?year=
exports.getStatement = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can view student fees", "NO_SCHOOL");
    const year = asYear(req.query.year);
    const student = await Student.findOne({ where: { id: req.params.id, school_id: schoolId } });
    if (!student) throw fail(404, "Student not found");
    const user = await User.findByPk(student.user_id);
    const cls = (await classOf([student.id], year, schoolId))[student.id];
    const structureRow = await Structure.findOne({ where: { school_id: schoolId, academic_year: year } });
    const structure = readStructure(structureRow);
    const rules = await loadFinanceRules(schoolId);
    const school = await db.school.findByPk(schoolId);
    const base = { year, school: { name: school?.school_name || "", address: [school?.district, school?.region].filter(Boolean).join(", ") }, student: { id: student.id, name: nameOf(user), admission_no: student.admission_no, residence: student.residence || "DAY" }, payment_info: { accepted_methods: rules.accepted_methods, mobile_money_accounts: rules.mobile_money_accounts, bank_accounts: rules.bank_accounts }, allow_partial_payments: rules.allow_partial_payments };
    if (!cls) return res.json({ ...base, problem: "NO_CLASS", message: "This student is not in a class for that year" });
    if (!structure) return res.json({ ...base, class: cls, problem: "NO_STRUCTURE", message: `There is no fee structure for ${year}. Set it up in Finances > Fee structure.` });

    const account = await Account.findOne({ where: { student_id: student.id, academic_year: year } });
    const payments = account ? await Payment.findAll({ where: { student_fee_account_id: account.id }, order: [["payment_date", "DESC"]] }) : [];
    const st = await statementFor({ student, user, cls, structure, account, payments, today: eatToday() });

    // the optional items the school offers this class, and whether the student takes them
    const sel = st.selected;
    const options = [
      ...structure.other_fees.filter((f) => f.optional && f.amounts?.[cls.level]).map((f) => ({ kind: "other", id: f.id, name: f.name, amount: f.amounts[cls.level], taken: (sel.other_fee_ids || []).includes(f.id) })),
      ...(student.residence === "BOARDING" ? structure.boarding_fees.filter((f) => f.optional) : []).map((f) => ({ kind: "boarding", id: f.id, name: f.name, amount: Object.values(f.amounts || {}).reduce((a, v) => a + Number(v || 0), 0), taken: (sel.boarding_fee_ids || []).includes(f.id) })),
    ];
    res.json({
      ...base,
      class: cls,
      totals: { total: st.total / 100, paid: st.paid / 100, balance: st.balance / 100, status: st.status, overdue: st.overdue },
      charges: st.allocated.map((c) => ({ key: c.key, kind: c.kind, name: c.name, due_date: c.due_date, amount: c.amount / 100, paid: c.paid / 100, balance: c.balance / 100, status: c.status, overdue: c.overdue })),
      options,
      payments: payments.map((p) => ({ id: p.id, amount: Number(p.amount_paid), method: p.payment_method, channel: p.channel, reference_no: p.reference_no, applies_to: p.applies_to || null, date: p.payment_date })),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/finance/students/:id/items { year, other_fee_ids, boarding_fee_ids }
exports.saveItems = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can change student fees", "NO_SCHOOL");
    const year = asYear(req.body?.year);
    const student = await Student.findOne({ where: { id: req.params.id, school_id: schoolId } });
    if (!student) throw fail(404, "Student not found");
    const cls = (await classOf([student.id], year, schoolId))[student.id];
    if (!cls) throw fail(409, "This student is not in a class for that year", "NO_CLASS");
    const structure = await loadStructure(schoolId, year);
    if (!structure) throw fail(409, `There is no fee structure for ${year}`, "NO_STRUCTURE");

    const okOther = new Set(structure.other_fees.filter((f) => f.optional).map((f) => f.id));
    const okBoard = new Set(student.residence === "BOARDING" ? structure.boarding_fees.filter((f) => f.optional).map((f) => f.id) : []);
    const pickIds = (arr, ok, what) => {
      if (arr === undefined) return [];
      if (!Array.isArray(arr) || arr.some((x) => !ok.has(x))) throw fail(400, `Unknown ${what}`, "BAD_ITEM");
      return [...new Set(arr)];
    };
    const items = { other_fee_ids: pickIds(req.body.other_fee_ids, okOther, "optional fee"), boarding_fee_ids: pickIds(req.body.boarding_fee_ids, okBoard, "boarding fee") };

    const [acc] = await Account.findOrCreate({
      where: { student_id: student.id, academic_year: year },
      defaults: { class_level_id: cls.id, optional_items: items, total_amount: "0.00", paid_amount: "0.00", balance: "0.00" },
    });
    const payments = await Payment.findAll({ where: { student_fee_account_id: acc.id } });
    const st = await statementFor({ student, cls, structure, account: { optional_items: items }, payments, today: eatToday() });
    // already-paid money must stay covered: refuse dropping an item that would leave a negative balance
    if (st.paid > st.total) throw fail(409, "Payments already received are more than the new total. Delete a payment first.", "OVERPAID");
    await acc.update({ optional_items: items, total_amount: money(st.total), paid_amount: money(st.paid), balance: money(st.balance) });
    res.json({ message: "Saved" });
  } catch (e) {
    sendError(res, e);
  }
};

exports.yearRows = yearRows;
exports.totalsOf = totalsOf;
exports._internal = { classOf, loadStructure, statementFor, asYear, nameOf, toCents };
