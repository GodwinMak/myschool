const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const SYSTEM_ROLES = ["SYSTEM ADMIN", "SYSTEM_ADMIN"];

// ENFORCE_USER_STATUS=true makes "deactivated" real: login is refused AND existing tokens
// stop working. It is opt-in because reg_users.status defaulted to false, so existing
// accounts may all read as inactive until someone reviews them (see the platform stats).
const enforceStatus = () => process.env.ENFORCE_USER_STATUS === "true";

const { demoExpired, DEMO_ENDED_MESSAGE } = require("../utils/demo");
const statusCache = new Map(); // userId -> { active, until }
const STATUS_TTL_MS = 30 * 1000;
const invalidateUserStatus = (userId) => statusCache.delete(String(userId));

const isUserActive = async (userId) => {
  const hit = statusCache.get(String(userId));
  if (hit && hit.until > Date.now()) return hit.active;
  const db = require("../models"); // lazy: avoids a load-order cycle
  const user = await db.user.findByPk(userId, { attributes: ["id", "status"] });
  const active = !!user && user.status !== false;
  statusCache.set(String(userId), { active, until: Date.now() + STATUS_TTL_MS });
  return active;
};

// A school the platform owner set to INACTIVE is locked out immediately (cached 30s).
const schoolCache = new Map(); // schoolId -> { active, until }
const invalidateSchoolStatus = (schoolId) => schoolCache.delete(String(schoolId));
const isSchoolActive = async (schoolId) => {
  const hit = schoolCache.get(String(schoolId));
  if (hit && hit.until > Date.now()) return hit.active;
  const db = require("../models");
  const school = await db.school.findByPk(schoolId, { attributes: ["id", "status", "demo_end"] });
  // unknown school: do not block here
  const reason = !school ? null : school.status === "INACTIVE" ? "SCHOOL_INACTIVE" : demoExpired(school) ? "DEMO_EXPIRED" : null;
  schoolCache.set(String(schoolId), { active: !reason, reason, until: Date.now() + STATUS_TTL_MS });
  return !reason;
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ code: "NO_TOKEN", message: "No token provided" });
  }
  jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
    if (err) {
      // 401 = "log in again". 403 is reserved for "you are logged in but not allowed".
      return res.status(401).json({
        code: err.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "TOKEN_INVALID",
        message: err.name === "TokenExpiredError" ? "Token expired" : "Invalid token",
      });
    }
    req.user = user;
    if (!SYSTEM_ROLES.includes(user.role) && user.school_id) {
      try {
        if (!(await isSchoolActive(user.school_id))) {
          const why = schoolCache.get(String(user.school_id));
          if (why && why.reason === "DEMO_EXPIRED") return res.status(401).json({ code: "DEMO_EXPIRED", message: DEMO_ENDED_MESSAGE });
          return res.status(401).json({ code: "SCHOOL_INACTIVE", message: "This school's account is inactive. Please contact MYSCHOOL support." });
        }
      } catch (e) {
        return next(e);
      }
    }
    if (enforceStatus() && !SYSTEM_ROLES.includes(user.role)) {
      try {
        if (!(await isUserActive(user.id))) {
          return res.status(401).json({ code: "ACCOUNT_DEACTIVATED", message: "Your account has been deactivated" });
        }
      } catch (e) {
        return next(e);
      }
    }
    next();
  });
};

module.exports = { authenticateToken, invalidateUserStatus, invalidateSchoolStatus };
