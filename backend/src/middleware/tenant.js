const isSystemAdmin = (user) =>
  !!user && ["SYSTEM ADMIN", "SYSTEM_ADMIN"].includes(user.role);

// School users can only act on their own school. Whatever school_id the client
// sends (params/body/query) must match the token, otherwise 403 TENANT_MISMATCH.
// The token value is then written back so controllers can't be given another tenant.
const enforceTenant = (req, res, next) => {
  if (isSystemAdmin(req.user)) return next();
  const tokenSchool = req.user && req.user.school_id;
  if (!tokenSchool) {
    return res.status(403).json({ code: "NO_SCHOOL", message: "User is not attached to a school" });
  }
  for (const bag of [req.params, req.body, req.query]) {
    if (bag && bag.school_id && String(bag.school_id) !== String(tokenSchool)) {
      return res.status(403).json({ code: "TENANT_MISMATCH", message: "Access to another school is not allowed" });
    }
  }
  if (req.params && req.params.school_id) req.params.school_id = tokenSchool;
  if (req.body && typeof req.body === "object" && "school_id" in req.body) req.body.school_id = tokenSchool;
  if (req.query && "school_id" in req.query) req.query.school_id = tokenSchool;
  return next();
};

// requireRole("ADMIN") -> ADMIN or system admin may pass.
const requireRole = (...roles) => (req, res, next) => {
  if (isSystemAdmin(req.user)) return next();
  if (req.user && roles.includes(req.user.role)) return next();
  return res.status(403).json({ code: "FORBIDDEN_ROLE", message: "You do not have permission to do this" });
};

module.exports = { enforceTenant, requireRole, isSystemAdmin };
