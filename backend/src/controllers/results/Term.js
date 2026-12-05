const db = require("../../models");
const { Op } = require("sequelize");

const Term = db.term;
const School = db.school;
const SchoolTermSetting = db.school_term_setting;

exports.createSchoolTermSetting = async (req, res) => {
  try {
    const { school_id, terms_per_year, payment_plan } = req.body;
    console.log(req.body);
    const school = await School.findOne({ where: { id: school_id } });
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    const existingSetting = await SchoolTermSetting.findOne({ where: { school_id } });
    if (existingSetting) {
      return res.status(409).json({ message: "School term setting already exists for this school" });
    }
    const newSetting = await SchoolTermSetting.create({
      school_id,
      terms_per_year,
      payment_plan
    });

    res.status(201).json({ message: "School term setting created successfully", schoolTermSetting: newSetting });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to create school term setting", error: error.message });
  }
};

exports.getSchoolTermSettingBySchoolId = async (req, res) => {
  try {
    const { school_id } = req.params;
    const schoolTermSetting = await SchoolTermSetting.findOne({ where: { school_id } });
    if (!schoolTermSetting) {
      return res.status(404).json({ message: "School term setting not found. Please Create School Term Settings" });
    }
    res.status(200).json({ schoolTermSetting });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve school term setting", error: error.message });
  }
};

exports.updateSchoolTermSetting = async (req, res) => {
  try {
    const { school_id } = req.params;
    const { terms_per_year, payment_plan } = req.body;
    const schoolTermSetting = await SchoolTermSetting.findOne({ where: { school_id } });
    if (!schoolTermSetting) {
      return res.status(404).json({ message: "School term setting not found for this school" });
    }
    await schoolTermSetting.update({
      terms_per_year,
      payment_plan
    });
    res.status(200).json({ message: "School term setting updated successfully", schoolTermSetting });
  } catch (error) {
    res.status(500).json({ message: "Failed to update school term setting", error: error.message });
  }
};

exports.deleteSchoolTermSetting = async (req, res) => {
  try {
    const { school_id } = req.params;
    const schoolTermSetting = await SchoolTermSetting.findOne({ where: { school_id } });
    if (!schoolTermSetting) {
      return res.status(404).json({ message: "School term setting not found for this school" });
    }
    await schoolTermSetting.destroy();
    res.status(200).json({ message: "School term setting deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete school term setting", error: error.message });
  }
};


// ---------------------------------------------------------------------------
// Terms follow the school's calendar year: every term starts and ends inside its year.
// "PRIMARY" is the bucket for Primary + O-Level (they share a calendar); "A-Level" is separate.
// ---------------------------------------------------------------------------
const PLAN_BY_COUNT = { 1: "ONE_TERM", 2: "TWO_TERMS", 3: "THREE_TERMS", 4: "FOUR_TERMS" };
const COUNT_BY_PLAN = { ONE_TERM: 1, TWO_TERMS: 2, THREE_TERMS: 3, FOUR_TERMS: 4 };
const TZ_OFFSET_MS = 3 * 3600 * 1000; // Tanzania (EAT, no daylight saving)

const fail = (status, message, code) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
};
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.message, error: e.status ? undefined : e.message });

const schoolIdOf = (req) => {
  const id = req.user && req.user.school_id;
  if (!id) throw fail(403, "Only a school admin can manage terms", "NO_SCHOOL");
  return id;
};

const levelsOf = (school) => {
  let v = school.school_levels;
  if (typeof v === "string") {
    try { v = JSON.parse(v); } catch { v = []; }
  }
  return Array.isArray(v) ? v : [];
};
// Which term calendars the school runs.
const groupsOf = (school) => {
  const levels = levelsOf(school);
  const groups = [];
  if (levels.includes("PRIMARY") || levels.includes("O-Level")) groups.push("PRIMARY");
  if (levels.includes("A-Level")) groups.push("A-Level");
  return groups;
};
const normalizeGroup = (l) => (l === "A-Level" ? "A-Level" : l === "PRIMARY" || l === "O-Level" ? "PRIMARY" : null);

const ymd = (d) => new Date(d).toISOString().slice(0, 10);
const parseDay = (v) => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(v)) return null;
  const d = new Date(v.slice(0, 10) + "T00:00:00.000Z");
  return Number.isNaN(d.getTime()) || ymd(d) !== v.slice(0, 10) ? null : d;
};

// Validates a term against the school's calendar, term plan and its other terms.
async function validateTerm({ schoolId, school, input, ignoreId }) {
  const name = String(input.name ?? "").trim();
  if (!name || name.length > 50) throw fail(400, "Term name is required (max 50 characters)");
  const order = Number(input.term_order);
  if (!Number.isInteger(order) || order < 1) throw fail(400, "term_order must be a whole number from 1");
  const year = Number(input.year);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw fail(400, "year must be between 2000 and 2100");
  const start = parseDay(input.start_date);
  const end = parseDay(input.end_date);
  if (!start || !end) throw fail(400, "start_date and end_date must be valid dates (YYYY-MM-DD)");
  if (end < start) throw fail(400, "The end date must not be before the start date");
  if (start.getUTCFullYear() !== year || end.getUTCFullYear() !== year) {
    throw fail(400, `Both dates must fall inside ${year}: terms follow the calendar year`, "OUTSIDE_YEAR");
  }
  const group = normalizeGroup(input.school_level);
  if (!group) throw fail(400, "Invalid school_level");
  if (!groupsOf(school).includes(group)) throw fail(400, "School does not offer the specified level");

  const setting = await SchoolTermSetting.findOne({ where: { school_id: schoolId } });
  if (setting && order > setting.terms_per_year) {
    throw fail(400, `Term order exceeds the number of terms per year (${setting.terms_per_year})`, "ORDER_TOO_HIGH");
  }

  const others = await Term.findAll({ where: { school_id: schoolId, year, school_level: group } });
  for (const t of others) {
    if (ignoreId && t.id === ignoreId) continue;
    if (t.term_order === order) throw fail(409, `Term ${order} already exists for ${year}`, "DUPLICATE_ORDER");
    if (start <= new Date(t.end_date) && end >= new Date(t.start_date)) {
      throw fail(409, `These dates overlap "${t.name}" (${ymd(t.start_date)} to ${ymd(t.end_date)})`, "OVERLAP");
    }
  }
  return { name, term_order: order, year, start_date: start, end_date: end, school_level: group };
}

const present = (t) => ({
  id: t.id,
  name: t.name,
  term_order: t.term_order,
  year: t.year,
  start_date: ymd(t.start_date),
  end_date: ymd(t.end_date),
  school_level: t.school_level,
});

exports.createTerm = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const school = await School.findByPk(schoolId);
    if (!school) throw fail(404, "School not found");
    const data = await validateTerm({ schoolId, school, input: req.body });
    const term = await Term.create({ ...data, school_id: schoolId });
    res.status(201).json({ message: "Term created successfully", term: present(term) });
  } catch (e) {
    sendError(res, e);
  }
};

exports.updateTerm = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const term = await Term.findOne({ where: { id: req.params.id, school_id: schoolId } });
    if (!term) throw fail(404, "Term not found");
    const school = await School.findByPk(schoolId);
    // Year and calendar (level) stay as they were; name, order and dates can change.
    const data = await validateTerm({
      schoolId,
      school,
      ignoreId: term.id,
      input: { ...req.body, year: term.year, school_level: term.school_level },
    });
    await term.update(data);
    res.json({ message: "Term updated", term: present(term) });
  } catch (e) {
    sendError(res, e);
  }
};

exports.deleteTerm = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const term = await Term.findOne({ where: { id: req.params.id, school_id: schoolId } });
    if (!term) throw fail(404, "Term not found");
    await term.destroy();
    res.json({ message: "Term deleted" });
  } catch (e) {
    sendError(res, e);
  }
};

exports.getAllTermsBySchoolIdByYear = async (req, res) => {
  try {
    const { year, school_id } = req.params;
    const { school_level } = req.query;
    const where = { school_id, year };
    if (school_level) where.school_level = school_level === "A-Level" ? "A-Level" : "PRIMARY";
    const terms = await Term.findAll({ where, order: [["term_order", "ASC"]] });
    res.status(200).json({ terms: terms.map(present) });
  } catch (error) {
    res.status(500).json({ message: "Failed to load terms", error: error.message });
  }
};

// GET /overview?year=2026 -> everything the Settings page needs in one call.
exports.getOverview = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const school = await School.findByPk(schoolId);
    if (!school) throw fail(404, "School not found");

    const today = new Date(Date.now() + TZ_OFFSET_MS).toISOString().slice(0, 10);
    let year = req.query.year === undefined ? Number(today.slice(0, 4)) : Number(req.query.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) throw fail(400, "year must be between 2000 and 2100");

    const setting = await SchoolTermSetting.findOne({ where: { school_id: schoolId } });
    const terms = await Term.findAll({ where: { school_id: schoolId, year }, order: [["term_order", "ASC"]] });
    const running = await Term.findAll({ where: { school_id: schoolId } });

    res.json({
      year,
      today,
      groups: groupsOf(school),
      setting: setting ? { terms_per_year: setting.terms_per_year, payment_plan: setting.payment_plan } : null,
      terms: terms.map(present),
      current_terms: running
        .map(present)
        .filter((t) => t.start_date <= today && today <= t.end_date),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /settings { terms_per_year } -> creates the setting on first use.
// A brand-new setting starts with one instalment per term; the school can change that
// under Financial configuration.
exports.upsertTermSettings = async (req, res) => {
  try {
    const schoolId = schoolIdOf(req);
    const count = Number(req.body.terms_per_year);
    if (!Number.isInteger(count) || count < 1 || count > 4) throw fail(400, "terms_per_year must be 1, 2, 3 or 4");

    const tooHigh = await Term.findOne({
      where: { school_id: schoolId, term_order: { [Op.gt]: count } },
      order: [["year", "DESC"]],
    });
    if (tooHigh) {
      throw fail(409, `${tooHigh.name} (${tooHigh.year}) is term ${tooHigh.term_order}: delete or reorder it first`, "TERMS_EXIST_ABOVE");
    }

    let setting = await SchoolTermSetting.findOne({ where: { school_id: schoolId } });
    if (!setting) {
      setting = await SchoolTermSetting.create({ school_id: schoolId, terms_per_year: count, payment_plan: PLAN_BY_COUNT[count] });
    } else {
      if (COUNT_BY_PLAN[setting.payment_plan] > count) {
        throw fail(409, "The payment plan has more instalments than this: lower it under Financial configuration first", "PLAN_TOO_LONG");
      }
      await setting.update({ terms_per_year: count });
    }
    res.json({ setting: { terms_per_year: setting.terms_per_year, payment_plan: setting.payment_plan } });
  } catch (e) {
    sendError(res, e);
  }
};

exports.PLAN_BY_COUNT = PLAN_BY_COUNT;
exports.COUNT_BY_PLAN = COUNT_BY_PLAN;
