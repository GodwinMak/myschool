const db = require("../models");

const SYSTEM_ROLES = ["SYSTEM ADMIN", "SYSTEM_ADMIN"];

// Role in the token is not enough: the admin row is re-checked on every request, so
// deactivating a system admin takes effect immediately, not when their token expires.
const requireSystemAdmin = async (req, res, next) => {
  try {
    if (!req.user || !SYSTEM_ROLES.includes(req.user.role)) {
      return res.status(403).json({ code: "FORBIDDEN_ROLE", message: "System admin access required" });
    }
    const admin = await db.system_admin.findByPk(req.user.id, { attributes: ["id", "status"] });
    if (!admin || admin.status === false) {
      // 401 so the frontend logs this session out.
      return res.status(401).json({ code: "ADMIN_INACTIVE", message: "This admin account is not active" });
    }
    req.systemAdmin = admin;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { requireSystemAdmin, SYSTEM_ROLES };
