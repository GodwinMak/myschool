const db = require("../../models");

const School = db.school;
const SchoolModule = db.school_module;
const ClassLevel = db.class_level;
const ClassLevelFees = db.class_level_fees;
const SchoolTermSetting = db.school_term_setting;
const { MODULE_KEYS } = require("../../config/modules");
const { isSystemAdmin } = require("../../middleware/tenant");

// DAY and/or BOARDING; a school always takes at least one kind of student
const RESIDENCES = ["DAY", "BOARDING"];
const cleanResidences = (v) => {
  const list = (Array.isArray(v) ? v : v ? [v] : []).filter((x) => RESIDENCES.includes(x));
  return RESIDENCES.filter((x) => list.includes(x));
};

exports.createSchool = async (req, res) => {
  try {
    const { school_name, district, region, country, reg_number, school_levels, residence_types } = req.body;
    const existingSchool = await School.findOne({ where: { school_name } });
    if (existingSchool) {
      return res.status(409).json({ message: "School with this name already exists" });
    }
    const allowedLevels = ["PRIMARY", "O-Level", "A-Level"];
    const normalizedLevels = Array.isArray(school_levels)
      ? school_levels
      : school_levels
        ? [school_levels]
        : [];
    const filteredLevels = normalizedLevels.filter((level) =>
      allowedLevels.includes(level)
    );

    const newSchool = await School.create({
      school_name,
      district,
      region,
      country,
      reg_number,
      school_levels: filteredLevels,
      residence_types: cleanResidences(residence_types).length ? cleanResidences(residence_types) : ["DAY"]
    });

    await SchoolModule.bulkCreate(
      MODULE_KEYS.map((key) => ({
        school_id: newSchool.id,
        module_key: key,
        is_enabled: true
      }))
    );

    res.status(201).json({ message: "School created successfully", school: newSchool });
  } catch (error) {
    res.status(500).json({ message: "Failed to create school", error: error.message });
  }
};

exports.getSchools = async (req, res) => {
  try {
    const where = isSystemAdmin(req.user) ? {} : { id: req.user.school_id || null };
    const schools = await School.findAll({ where });
    res.status(200).json({ schools });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve schools", error: error.message });
  }
};

exports.getSchoolById = async (req, res) => {
  try {
    const { id } = req.params;
    const school = await School.findByPk(id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    res.status(200).json({ school });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve school", error: error.message });
  }
};

exports.updateSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      school_name,
      district,
      region,
      country,
      reg_number,
      school_levels,
      residence_types
    } = req.body;
    const school = await School.findByPk(id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    const allowedLevels = ["PRIMARY", "O-Level", "A-Level"];
    const normalizedLevels = Array.isArray(school_levels)
      ? school_levels
      : school_levels
        ? [school_levels]
        : null;
    const filteredLevels = normalizedLevels
      ? normalizedLevels.filter((level) => allowedLevels.includes(level))
      : null;

    if (filteredLevels) {
      let have = school.school_levels;
      if (!Array.isArray(have)) { try { have = JSON.parse(have || "[]"); } catch { have = []; } }
      const dropped = have.filter((l) => !filteredLevels.includes(l));
      if (dropped.length) {
        const classes = await db.class_level.findAll({ where: { school_id: school.id } });
        const levelOf = (c) => (c.prefix === "GRADE" ? "PRIMARY" : c.level_number >= 5 ? "A-Level" : "O-Level");
        for (const lv of dropped) {
          const n = classes.filter((c) => levelOf(c) === lv).length;
          if (n) return res.status(409).json({ code: "LEVEL_HAS_CLASSES", message: `${lv} still has ${n} class${n === 1 ? "" : "es"}. Remove ${n === 1 ? "it" : "them"} under Classes first.` });
        }
      }
    }
    let residences = null;
    if (residence_types !== undefined) {
      residences = cleanResidences(residence_types);
      if (!residences.length) return res.status(400).json({ code: "RESIDENCE_REQUIRED", message: "Choose day scholars, boarding scholars or both" });
      // a kind that still has students cannot be switched off
      for (const kind of RESIDENCES.filter((k) => !residences.includes(k))) {
        const n = await db.student.count({ where: { school_id: school.id, residence: kind } });
        if (n) return res.status(409).json({ code: "RESIDENCE_IN_USE", message: `${n} student${n === 1 ? " is" : "s are"} ${kind === "DAY" ? "day scholars" : "boarders"}. Change ${n === 1 ? "their" : "their"} type first.` });
      }
    }
    const patch = { school_name, district, region, country, reg_number };
    Object.keys(patch).forEach((k) => patch[k] === undefined && delete patch[k]);
    await school.update({ ...patch, ...(filteredLevels ? { school_levels: filteredLevels } : {}), ...(residences ? { residence_types: residences } : {}) });
    res.status(200).json({ message: "School updated successfully", school });
  } catch (error) {
    res.status(500).json({ message: "Failed to update school", error: error.message });
  }
};

exports.deleteSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const school = await School.findByPk(id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }
    await school.destroy();
    res.status(200).json({ message: "School deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete school", error: error.message });
  }
};

exports.createClassLevelFees = async (req, res) => {
  try {
    const { class_level_id, amount } = req.body;
    const classLevel = await ClassLevel.findByPk(class_level_id);
    if (!classLevel) {
      return res.status(404).json({ message: "Class level not found" });
    }
    const newClassLevelFees = await ClassLevelFees.create({
      class_level_id,
      amount
    });

    res.status(201).json({ message: "Class level fees created successfully", classLevelFees: newClassLevelFees });
  } catch (error) {
    res.status(500).json({ message: "Failed to create class level fees", error: error.message });
  }
};

exports.getSchoolCount = async (req, res) => {
  try {
    const count = await School.count();
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve school count", error: error.message });
  }
};

exports.getSchoolCountStatus = async (req, res) => {
  try {
    const activeCount = await School.count({ where: { status: "ACTIVE" } });
    const inactiveCount = await School.count({ where: { status: "INACTIVE" } });
    const demoCount = await School.count({ where: { status: "DEMO" } });
    res.status(200).json({ active: activeCount, inactive: inactiveCount, demo: demoCount });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve school count by status", error: error.message });
  }
};

// The school's own admin finishes the setup wizard (school comes from the token).
exports.completeSetup = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) return res.status(400).json({ message: "No school on this account" });
    const school = await School.findByPk(schoolId);
    if (!school) return res.status(404).json({ message: "School not found" });
    await school.update({ setup_completed: true });
    res.status(200).json({ message: "Setup completed", school });
  } catch (error) {
    res.status(500).json({ message: "Failed to complete setup" });
  }
};
