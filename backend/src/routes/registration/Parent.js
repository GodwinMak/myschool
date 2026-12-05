const router = require("express").Router();
const { enforceTenant, requireRole } = require("../../middleware/tenant");
const moduleGuard = require("../../middleware/moduleGuard");
const { getParentCountBySchoolId } = require("../../controllers/registration/Parent");
const people = require("../../controllers/registration/SchoolPeople");
const portal = require("../../controllers/registration/ParentPortal");

router.use(enforceTenant);

// A parent's own view of their children (the handlers check the child is theirs).
router.get("/portal/children", requireRole("PARENT"), portal.children);
router.get("/portal/children/:id/fees", requireRole("PARENT"), portal.fees);
router.get("/portal/children/:id/report", requireRole("PARENT"), portal.report);

router.get("/count/school/:school_id", getParentCountBySchoolId);

// School admin: create / load / edit a parent. The school always comes from the token.
router.post("/", moduleGuard("registration"), requireRole("ADMIN"), people.createParent);
router.get("/user/:userId", moduleGuard("registration"), requireRole("ADMIN"), people.getParent);
router.put("/user/:userId", moduleGuard("registration"), requireRole("ADMIN"), people.updateParent);
router.get("/user/:userId/children", moduleGuard("registration"), requireRole("ADMIN"), people.getParentChildren);
router.post("/children", moduleGuard("registration"), requireRole("ADMIN"), people.linkChild);
router.delete("/children/:studentId", moduleGuard("registration"), requireRole("ADMIN"), people.unlinkChild);

module.exports = router;
