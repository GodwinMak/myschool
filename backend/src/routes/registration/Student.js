const router = require("express").Router();
const { enforceTenant, requireRole } = require("../../middleware/tenant");
const moduleGuard = require("../../middleware/moduleGuard");
const { getStudentCountBySchoolId } = require("../../controllers/registration/Student");
const people = require("../../controllers/registration/SchoolPeople");

router.use(enforceTenant);

router.get("/count/school/:school_id", getStudentCountBySchoolId);
router.get("/form-options", moduleGuard("registration"), requireRole("ADMIN"), people.studentFormOptions);

// School admin: create / load / edit a student. The school always comes from the token.
router.post("/", moduleGuard("registration"), requireRole("ADMIN"), people.createStudent);
router.get("/user/:userId", moduleGuard("registration"), requireRole("ADMIN"), people.getStudent);
router.put("/user/:userId", moduleGuard("registration"), requireRole("ADMIN"), people.updateStudent);

module.exports = router;
