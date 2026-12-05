const db = require("../models");
const { MODULES, MODULE_KEYS } = require("../config/modules");

const School = db.school;
const SchoolModule = db.school_module;

const ensureSchoolModules = async (schoolId, transaction) => {
  const existing = await SchoolModule.findAll({
    where: { school_id: schoolId },
    transaction
  });

  const existingKeys = new Set(existing.map((item) => item.module_key));
  const missing = MODULE_KEYS.filter((key) => !existingKeys.has(key));

  if (missing.length > 0) {
    await SchoolModule.bulkCreate(
      missing.map((key) => ({
        school_id: schoolId,
        module_key: key,
        is_enabled: true
      })),
      { transaction }
    );
  }

  return SchoolModule.findAll({ where: { school_id: schoolId }, transaction });
};

exports.getSchoolModules = async (req, res) => {
  try {
    const { school_id } = req.params;
    const school = await School.findByPk(school_id);
    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }

    const modules = await ensureSchoolModules(school_id);
    const response = MODULES.map((module) => {
      const record = modules.find((item) => item.module_key === module.key);
      return {
        key: module.key,
        label: module.label,
        is_enabled: record ? record.is_enabled : true
      };
    });

    return res.status(200).json({ school_id, modules: response });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load modules", error: error.message });
  }
};

exports.updateSchoolModules = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { school_id } = req.params;
    const { modules } = req.body;

    const school = await School.findByPk(school_id, { transaction });
    if (!school) {
      await transaction.rollback();
      return res.status(404).json({ message: "School not found" });
    }

    if (!Array.isArray(modules)) {
      await transaction.rollback();
      return res.status(400).json({ message: "modules must be an array" });
    }

    for (const item of modules) {
      if (!item || !MODULE_KEYS.includes(item.key)) {
        await transaction.rollback();
        return res.status(400).json({ message: "Invalid module key" });
      }

      await SchoolModule.upsert(
        {
          school_id,
          module_key: item.key,
          is_enabled: Boolean(item.is_enabled)
        },
        { transaction }
      );
    }

    const updated = await ensureSchoolModules(school_id, transaction);
    await transaction.commit();

    const response = MODULES.map((module) => {
      const record = updated.find((item) => item.module_key === module.key);
      return {
        key: module.key,
        label: module.label,
        is_enabled: record ? record.is_enabled : true
      };
    });

    return res.status(200).json({ school_id, modules: response });
  } catch (error) {
    await transaction.rollback();
    return res.status(500).json({ message: "Failed to update modules", error: error.message });
  }
};

exports.ensureSchoolModules = ensureSchoolModules;
