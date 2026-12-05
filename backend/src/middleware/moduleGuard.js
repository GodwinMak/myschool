const db = require("../models");
const { MODULE_KEYS } = require("../config/modules");

const SchoolModule = db.school_module;

const isSystemAdmin = (user) =>
  !!user && ["SYSTEM ADMIN", "SYSTEM_ADMIN"].includes(user.role);

const moduleGuard = (moduleKey) => async (req, res, next) => {
  try {
    if (!MODULE_KEYS.includes(moduleKey)) {
      return res.status(500).json({ message: "Unknown module key" });
    }

    if (isSystemAdmin(req.user)) {
      req.moduleKey = moduleKey;
      return next();
    }

    // Tenant comes ONLY from the verified token. Never from body/query/params,
    // otherwise a user could point the check at a school that has the module enabled.
    const schoolId = req.user && req.user.school_id;
    if (!schoolId) {
      return res.status(403).json({ code: "NO_SCHOOL", message: "User is not attached to a school" });
    }

    const [moduleRecord] = await SchoolModule.findOrCreate({
      where: { school_id: schoolId, module_key: moduleKey },
      defaults: { is_enabled: true },
    });

    if (!moduleRecord.is_enabled) {
      // 403 with a code: the frontend must NOT treat this as "session expired".
      return res.status(403).json({ code: "MODULE_DISABLED", message: "Module is disabled", module: moduleKey });
    }

    req.moduleKey = moduleKey;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = moduleGuard;
