const db = require("../../models");

const School = db.school;
const SchoolGradeFormat = db.school_grade_format;

const { PRESETS } = require("../../config/gradingPresets");
const { isSystemAdmin } = require("../../middleware/tenant");

const ALLOWED_LEVELS = ["PRIMARY", "O-Level", "A-Level"];
// Free-form label (1-3 chars: A, B+, E, S ...) so both NECTA and custom scales work.
const GRADE_LABEL = /^[A-Z][A-Z+\-]{0,2}$/;

const badRequest = (message) => {
  const err = new Error(message);
  err.status = 400;
  return err;
};

const normalizePoints = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const points = Number(value);
  if (Number.isNaN(points) || points < 0 || points > 99.9) {
    throw badRequest("points must be a number between 0 and 99.9");
  }
  return points;
};

// A school user may only touch their own school's rows.
const ownsRow = (req, row) => isSystemAdmin(req.user) || String(row.school_id) === String(req.user.school_id);

const parseSchoolLevels = (school) => {
  if (Array.isArray(school.school_levels)) return school.school_levels;
  try {
    return JSON.parse(school.school_levels || "[]");
  } catch {
    return [];
  }
};

const validateRanges = (ranges) => {
  const normalized = ranges.map((range) => {
    const start = Number(range.start_value);
    const end = Number(range.end_value);
    if (!GRADE_LABEL.test(String(range.grade || ""))) {
      throw badRequest("Invalid grade label (use 1-3 characters such as A, B+, E)");
    }
    if (Number.isNaN(start) || Number.isNaN(end)) {
      throw badRequest("Start and end values must be numbers");
    }
    if (start > end) {
      throw badRequest("start_value must be less than or equal to end_value");
    }
    if (start < 0 || end > 100) {
      throw badRequest("Marks must be between 0 and 100");
    }
    return {
      id: range.id,
      grade: range.grade,
      start_value: start,
      end_value: end,
      points: normalizePoints(range.points)
    };
  });

  const sorted = [...normalized].sort((a, b) => a.start_value - b.start_value);
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].start_value <= sorted[i - 1].end_value) {
      throw badRequest("Grade ranges overlap");
    }
  }
  return normalized;
};

exports.getGradeRanges = async (req, res) => {
  try {
    const { school_id } = req.params;
    const { school_level } = req.query;
    if (!ALLOWED_LEVELS.includes(school_level)) {
      return res.status(400).json({ message: "Invalid school_level" });
    }
    const grades = await SchoolGradeFormat.findAll({
      where: { school_id, school_level },
      order: [["start_value", "DESC"]]
    });
    res.status(200).json({ grades });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve grade ranges", error: error.message });
  }
};

exports.createGradeRange = async (req, res) => {
  try {
    const { school_id, school_level, start_value, end_value, grade, points } = req.body;
    if (!ALLOWED_LEVELS.includes(school_level)) {
      return res.status(400).json({ message: "Invalid school_level" });
    }
    const school = await School.findByPk(school_id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    const schoolLevels = parseSchoolLevels(school);
    if (!schoolLevels.includes(school_level)) {
      return res.status(400).json({ message: "School does not offer the specified level" });
    }
    const [clean] = validateRanges([{ start_value, end_value, grade, points }]);

    const newRange = await SchoolGradeFormat.create({
      school_id,
      school_level,
      start_value: clean.start_value,
      end_value: clean.end_value,
      grade: clean.grade,
      points: clean.points
    });
    res.status(201).json({ message: "Grade range created successfully", grade: newRange });
  } catch (error) {
    console.log(error)
    res.status(error.status || 500).json({ message: error.message || "Failed to create grade range" });
  }
};

exports.updateGradeRange = async (req, res) => {
  try {
    const { id } = req.params;
    const { start_value, end_value, grade, points } = req.body;
    const existing = await SchoolGradeFormat.findByPk(id);
    if (!existing || !ownsRow(req, existing)) {
      return res.status(404).json({ message: "Grade range not found" });
    }
    const [clean] = validateRanges([{ start_value, end_value, grade, points }]);
    await existing.update({
      start_value: clean.start_value,
      end_value: clean.end_value,
      grade: clean.grade,
      points: clean.points
    });
    res.status(200).json({ message: "Grade range updated successfully", grade: existing });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || "Failed to update grade range" });
  }
};

exports.deleteGradeRange = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await SchoolGradeFormat.findByPk(id);
    if (!existing || !ownsRow(req, existing)) {
      return res.status(404).json({ message: "Grade range not found" });
    }
    await existing.destroy();
    res.status(200).json({ message: "Grade range deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete grade range", error: error.message });
  }
};

exports.bulkUpsertGradeRanges = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { school_id, school_level, ranges, delete_ids } = req.body;
    if (!ALLOWED_LEVELS.includes(school_level)) {
      await transaction.rollback();
      return res.status(400).json({ message: "Invalid school_level" });
    }
    const school = await School.findByPk(school_id);
    if (!school) {
      await transaction.rollback();
      return res.status(404).json({ message: "School not found" });
    }
    const schoolLevels = parseSchoolLevels(school);
    if (!schoolLevels.includes(school_level)) {
      await transaction.rollback();
      return res.status(400).json({ message: "School does not offer the specified level" });
    }
    if (!Array.isArray(ranges)) {
      await transaction.rollback();
      return res.status(400).json({ message: "ranges must be an array" });
    }

    const normalizedRanges = validateRanges(ranges);
    const deleteIds = Array.isArray(delete_ids) ? delete_ids : [];

    const existing = await SchoolGradeFormat.findAll({
      where: { school_id, school_level },
      transaction
    });
    const existingMap = new Map(existing.map((item) => [item.id, item]));
    const incomingIds = new Set(normalizedRanges.filter((r) => r.id).map((r) => r.id));
    const deleteSet = new Set(deleteIds);

    const base = existing
      .filter((item) => !deleteSet.has(item.id))
      .filter((item) => !incomingIds.has(item.id))
      .map((item) => ({
        id: item.id,
        grade: item.grade,
        start_value: item.start_value,
        end_value: item.end_value,
        points: item.points
      }));

    validateRanges([...base, ...normalizedRanges]);

    if (deleteIds.length > 0) {
      await SchoolGradeFormat.destroy({
        where: { id: deleteIds, school_id, school_level },
        transaction
      });
    }

    for (const range of normalizedRanges) {
      if (range.id && existingMap.has(range.id)) {
        await existingMap.get(range.id).update(
          {
            grade: range.grade,
            start_value: range.start_value,
            end_value: range.end_value,
            points: range.points
          },
          { transaction }
        );
      } else {
        await SchoolGradeFormat.create(
          {
            school_id,
            school_level,
            grade: range.grade,
            start_value: range.start_value,
            end_value: range.end_value,
            points: range.points
          },
          { transaction }
        );
      }
    }

    await transaction.commit();
    res.status(200).json({ message: "Grade ranges saved successfully" });
  } catch (error) {
    console.log(error)
    await transaction.rollback();
    res.status(error.status || 500).json({ message: error.message || "Failed to save grade ranges" });
  }
};

// GET /presets/list?school_level=O-Level  -> presets a school can apply (all levels if omitted)
exports.getPresets = (req, res) => {
  const { school_level } = req.query;
  const presets = Object.values(PRESETS)
    .filter((preset) => !school_level || preset.school_level === school_level)
    .map((preset) => ({
      key: preset.key,
      label: preset.label,
      school_level: preset.school_level,
      verified: preset.verified,
      has_divisions: !!preset.division,
      division: preset.division,
      bands: preset.bands.map(([grade, start_value, end_value, points]) => ({ grade, start_value, end_value, points }))
    }));
  res.status(200).json({ presets });
};

// POST /apply-preset { school_id, preset_key }
// Replaces the school's scale for that level with the preset, in one transaction.
// Afterwards the rows are ordinary rows: the school can edit them (= custom scale).
exports.applyPreset = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { school_id, preset_key } = req.body;
    const preset = PRESETS[preset_key];
    if (!preset) {
      await transaction.rollback();
      return res.status(400).json({ message: "Unknown preset_key" });
    }
    const school = await School.findByPk(school_id);
    if (!school) {
      await transaction.rollback();
      return res.status(404).json({ message: "School not found" });
    }
    if (!parseSchoolLevels(school).includes(preset.school_level)) {
      await transaction.rollback();
      return res.status(400).json({ message: "School does not offer the level for this preset" });
    }

    await SchoolGradeFormat.destroy({
      where: { school_id, school_level: preset.school_level },
      transaction
    });
    await SchoolGradeFormat.bulkCreate(
      preset.bands.map(([grade, start_value, end_value, points]) => ({
        school_id,
        school_level: preset.school_level,
        grade,
        start_value,
        end_value,
        points
      })),
      { transaction }
    );

    await transaction.commit();
    res.status(200).json({ message: `${preset.label} applied`, verified: preset.verified });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: error.message || "Failed to apply preset" });
  }
};
