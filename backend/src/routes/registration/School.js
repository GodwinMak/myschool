const {
	createSchool,
	getSchoolCount,
	getSchoolCountStatus,
	getSchools,
	getSchoolById,
	updateSchool,
	completeSetup
} = require("../../controllers/registration/School");
const { getSummary } = require("../../controllers/registration/SchoolDashboard");
const moduleGuard = require("../../middleware/moduleGuard");
const { requireRole, isSystemAdmin } = require("../../middleware/tenant");

const router = require("express").Router();

// School users only ever touch their own school (taken from the token).
const ownSchoolOnly = (req, res, next) => {
	if (isSystemAdmin(req.user)) return next();
	if (!req.user.school_id || String(req.params.id) !== String(req.user.school_id)) {
		return res.status(403).json({ code: "TENANT_MISMATCH", message: "Access to another school is not allowed" });
	}
	next();
};
const systemAdminOnly = (req, res, next) =>
	isSystemAdmin(req.user) ? next() : res.status(403).json({ code: "FORBIDDEN_ROLE", message: "You do not have permission to do this" });

router.use(moduleGuard("registration"));
// Schools are created by the platform owner (POST /api/system-admin/platform/schools), not here.
router.post("/create", systemAdminOnly, createSchool);
router.get("/", getSchools); // system admin: all schools, school user: only their own
router.get("/count", systemAdminOnly, getSchoolCount);
router.get("/count/status", systemAdminOnly, getSchoolCountStatus);
router.post("/complete-setup", requireRole("ADMIN"), completeSetup);
router.get("/dashboard/summary", getSummary); // admin, or head / academic / discipline teachers (checked inside)
router.get("/:id", ownSchoolOnly, getSchoolById);
// School information is edited by the school's own admin only. The platform owner manages
// module access (/api/modules), not the school's details.
const schoolAdminOnly = (req, res, next) =>
	req.user && req.user.role === "ADMIN"
		? next()
		: res.status(403).json({ code: "FORBIDDEN_ROLE", message: "Only the school's own administrator can change school information" });
router.patch("/:id", schoolAdminOnly, ownSchoolOnly, updateSchool);

module.exports = router;
