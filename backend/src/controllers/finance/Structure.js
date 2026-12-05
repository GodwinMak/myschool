const db = require("../../models");
const { loadFinanceRules } = require("./Settings");
const { levelOfClass } = require("../../utils/subjectGroups");

const Structure = db.fin_fee_structure;
const ClassLevel = db.class_level;
const School = db.school;
const TermSetting = db.school_term_setting;

const LEVEL_LABEL = { PRIMARY: "Primary", "O-Level": "O-Level", "A-Level": "A-Level" };

const MAX_INSTALLMENTS = 12;
const MAX_AMOUNT = 1e10;
const classLabel = (c) => `${c.prefix === "FORM" ? "Form" : "Grade"} ${c.level_number}`;

const fail = (status, message, code) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
};
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.message });

const asYear = (v) => {
  const y = Number(v);
  if (!Number.isInteger(y) || y < 2000 || y > 2100) throw fail(400, "year must be between 2000 and 2100", "BAD_YEAR");
  return y;
};
const validDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
const money = (v, what) => {
  if (v === "" || v === null || v === undefined) return 0;
  const n = Number(typeof v === "string" ? v.replace(/[,\s]/g, "") : v); // "620,000" is fine
  if (!Number.isFinite(n) || n < 0 || n > MAX_AMOUNT || Math.abs(n * 100 - Math.round(n * 100)) > 1e-6) {
    throw fail(400, `${what}: amount must be zero or more, with at most 2 decimals`, "BAD_AMOUNT");
  }
  return Math.round(n * 100) / 100;
};
const sum = (a) => Math.round(a.reduce((x, y) => x + y, 0) * 100) / 100;

// JSON columns come back as text on some MySQL/MariaDB setups
const json = (v, fallback) => {
  if (v === null || v === undefined) return fallback;
  if (typeof v !== "string") return v;
  try { return JSON.parse(v); } catch { return fallback; }
};

const schoolClasses = async (schoolId) => {
  const rows = await ClassLevel.findAll({ where: { school_id: schoolId } });
  return rows
    .sort((a, b) => (a.prefix === b.prefix ? a.level_number - b.level_number : a.prefix === "GRADE" ? -1 : 1))
    .map((c) => ({ id: c.id, label: classLabel(c), level: levelOfClass(c) }));
};

// the levels the school offers: other fees are priced per level (Primary, O-Level...), not per class
const schoolLevels = async (schoolId, classes) => {
  const school = await School.findByPk(schoolId);
  let offered = school?.school_levels;
  if (typeof offered === "string") offered = json(offered, []);
  if (!Array.isArray(offered)) offered = [];
  const keys = ["PRIMARY", "O-Level", "A-Level"].filter((k) => offered.includes(k) || classes.some((c) => c.level === k));
  return keys.map((k) => ({ key: k, label: LEVEL_LABEL[k] }));
};

const residenceTypes = async (schoolId) => {
  const school = await School.findByPk(schoolId);
  let t = school?.residence_types;
  if (typeof t === "string") t = json(t, null);
  return Array.isArray(t) && t.length ? t : ["DAY"];
};

const termsPerYear = async (schoolId) => {
  const t = await TermSetting.findOne({ where: { school_id: schoolId } });
  return t?.terms_per_year || 2;
};

const shape = (row, classes) => {
  const installments = json(row.installments, []).map((i) => ({ label: i.label, due_date: i.due_date || null, term: i.term || 1 }));
  const school_fees = json(row.school_fees, {});
  const other_fees = json(row.other_fees, []);
  const boarding_fees = json(row.boarding_fees, []);
  const totals = {};
  for (const c of classes) {
    const sf = sum((school_fees[c.id] || []).map(Number));
    const other = sum(other_fees.filter((f) => !f.optional).map((f) => Number(f.amounts?.[c.level] || 0)));
    totals[c.id] = { school_fees: sf, other_fees: other, total: sum([sf, other]) };
  }
  return { id: row.id, year: row.academic_year, installments, school_fees, other_fees, boarding_fees, notes: row.notes || "", totals };
};

const payInfo = (rules) => ({
  accepted_methods: rules.accepted_methods,
  mobile_money_accounts: rules.mobile_money_accounts,
  bank_accounts: rules.bank_accounts,
});

// GET /api/finance/structure?year=2026
exports.getStructure = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can view the fee structure", "NO_SCHOOL");
    const year = asYear(req.query.year ?? new Date().getFullYear());
    const [classes, rules, row, terms] = await Promise.all([
      schoolClasses(schoolId),
      loadFinanceRules(schoolId),
      Structure.findOne({ where: { school_id: schoolId, academic_year: year } }),
      termsPerYear(schoolId),
    ]);
    const levels = await schoolLevels(schoolId, classes);
    const years = (await Structure.findAll({ where: { school_id: schoolId }, attributes: ["academic_year"] })).map((r) => r.academic_year).sort((a, b) => b - a);
    res.json({
      year,
      currency: "TZS",
      classes,
      levels,
      residence_types: await residenceTypes(schoolId),
      terms_per_year: terms,
      installments_setting: rules.installments,
      payment_info: payInfo(rules),
      years_with_structure: years,
      structure: row ? shape(row, classes) : null,
    });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/finance/structure { year, installments:[{label,due_date}], school_fees:{classId:[..]}, other_fees:[{name,optional,amounts:{classId:n}}] }
exports.saveStructure = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can change the fee structure", "NO_SCHOOL");
    const b = req.body || {};
    const year = asYear(b.year);
    const classes = await schoolClasses(schoolId);
    const levels = await schoolLevels(schoolId, classes);
    const levelKeys = new Set(levels.map((l) => l.key));
    const terms = await termsPerYear(schoolId);
    const ids = new Set(classes.map((c) => c.id));
    const rules = await loadFinanceRules(schoolId);
    const existing = await Structure.findOne({ where: { school_id: schoolId, academic_year: year } });

    // instalments
    if (!Array.isArray(b.installments) || b.installments.length < 1 || b.installments.length > MAX_INSTALLMENTS) {
      throw fail(400, `A structure needs 1 to ${MAX_INSTALLMENTS} instalments`, "BAD_INSTALLMENTS");
    }
    const n = b.installments.length;
    const settingN = rules.installments;
    if (settingN && n !== settingN && !(existing && json(existing.installments, []).length === n)) {
      throw fail(409, `The school pays fees in ${settingN} instalments (Settings > Financial). Use ${settingN} instalments here, or change the setting first.`, "INSTALLMENTS_MISMATCH");
    }
    const installments = b.installments.map((i, k) => {
      const label = String(i?.label ?? "").trim().replace(/\s+/g, " ");
      if (!label || label.length > 60) throw fail(400, `Instalment ${k + 1} needs a name (max 60 characters)`, "BAD_INSTALLMENT");
      const due = i?.due_date ? String(i.due_date) : null;
      if (due && !validDate(due)) throw fail(400, `Instalment ${k + 1}: the due date is not valid`, "BAD_INSTALLMENT");
      if (due && Number(due.slice(0, 4)) !== year) throw fail(400, `Instalment ${k + 1}: the due date must be in ${year}`, "BAD_INSTALLMENT");
      const term = i?.term === undefined || i?.term === null || i?.term === "" ? 1 : Number(i.term);
      if (!Number.isInteger(term) || term < 1 || term > terms) throw fail(400, `Instalment ${k + 1}: the term must be from 1 to ${terms}`, "BAD_INSTALLMENT");
      return { label, due_date: due, term };
    });
    if (installments.some((i, k) => k && i.term < installments[k - 1].term)) throw fail(400, "Instalments must follow the order of the terms", "BAD_INSTALLMENT");
    const dues = installments.map((i) => i.due_date).filter(Boolean);
    if (dues.some((d, k) => k && d < dues[k - 1])) throw fail(400, "Instalment due dates must be in order", "BAD_INSTALLMENT");

    // school fees by class and instalment
    const sfIn = b.school_fees && typeof b.school_fees === "object" ? b.school_fees : {};
    const school_fees = {};
    for (const [cid, arr] of Object.entries(sfIn)) {
      if (!ids.has(cid)) throw fail(400, "A class in school_fees does not belong to this school", "BAD_CLASS");
      if (!Array.isArray(arr) || arr.length !== n) throw fail(400, `Each class needs exactly ${n} instalment amounts`, "BAD_AMOUNT");
      const label = classes.find((c) => c.id === cid).label;
      school_fees[cid] = arr.map((v, k) => money(v, `${label}, ${installments[k].label}`));
    }

    // other fees
    const ofIn = Array.isArray(b.other_fees) ? b.other_fees : [];
    if (ofIn.length > 30) throw fail(400, "At most 30 other fees", "BAD_FEE");
    const seen = new Set();
    const other_fees = ofIn.map((f, k) => {
      const name = String(f?.name ?? "").trim().replace(/\s+/g, " ");
      if (!name || name.length > 80) throw fail(400, `Other fee ${k + 1} needs a name (max 80 characters)`, "BAD_FEE");
      if (seen.has(name.toLowerCase())) throw fail(400, `"${name}" is listed twice`, "BAD_FEE");
      seen.add(name.toLowerCase());
      const amounts = {};
      for (const [lv, v] of Object.entries(f.amounts || {})) {
        if (!levelKeys.has(lv)) throw fail(400, `${name}: the school does not offer level ${lv}`, "BAD_LEVEL");
        const a = money(v, name);
        if (a > 0) amounts[lv] = a;
      }
      return { id: String(f.id || `f${k + 1}`).slice(0, 40), name, optional: !!f.optional, amounts };
    });

    // boarding fees: charged per term
    const bfIn = Array.isArray(b.boarding_fees) ? b.boarding_fees : [];
    if (bfIn.length && !(await residenceTypes(schoolId)).includes("BOARDING")) throw fail(409, "The school does not take boarders. Turn boarding on in School settings first.", "NO_BOARDING");
    if (bfIn.length > 10) throw fail(400, "At most 10 boarding fees", "BAD_FEE");
    const bseen = new Set();
    const boarding_fees = bfIn.map((f, k) => {
      const name = String(f?.name ?? "").trim().replace(/\s+/g, " ");
      if (!name || name.length > 80) throw fail(400, `Boarding fee ${k + 1} needs a name (max 80 characters)`, "BAD_FEE");
      if (bseen.has(name.toLowerCase())) throw fail(400, `"${name}" is listed twice`, "BAD_FEE");
      bseen.add(name.toLowerCase());
      const amounts = {};
      for (const [t, v] of Object.entries(f.amounts || {})) {
        if (!/^\d+$/.test(t) || Number(t) < 1 || Number(t) > terms) throw fail(400, `${name}: term ${t} does not exist`, "BAD_FEE");
        const a = money(v, name);
        if (a > 0) amounts[t] = a;
      }
      return { id: String(f.id || `b${k + 1}`).slice(0, 40), name, optional: !!f.optional, amounts };
    });
    const notes = String(b.notes ?? "").trim().slice(0, 500);

    const values = { school_id: schoolId, academic_year: year, installments, school_fees, other_fees, boarding_fees, notes };
    const row = existing ? await existing.update(values) : await Structure.create(values);
    res.status(existing ? 200 : 201).json({ year, currency: "TZS", classes, levels, residence_types: await residenceTypes(schoolId), terms_per_year: terms, installments_setting: rules.installments, payment_info: payInfo(rules), structure: shape(row, classes) });
  } catch (e) {
    if (e?.name === "SequelizeUniqueConstraintError") return res.status(409).json({ code: "STRUCTURE_EXISTS", message: "This year already has a fee structure" });
    sendError(res, e);
  }
};

// DELETE /api/finance/structure?year=2026
exports.deleteStructure = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can change the fee structure", "NO_SCHOOL");
    const year = asYear(req.query.year);
    const n = await Structure.destroy({ where: { school_id: schoolId, academic_year: year } });
    if (!n) throw fail(404, "No fee structure for that year", "NOT_FOUND");
    res.json({ message: "Fee structure removed" });
  } catch (e) {
    sendError(res, e);
  }
};
