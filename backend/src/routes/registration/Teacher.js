const router = require("express").Router();
const { enforceTenant, requireRole } = require("../../middleware/tenant");
const moduleGuard = require("../../middleware/moduleGuard");
const { getTeacherCountBySchoolId } = require("../../controllers/registration/Teacher");
const people = require("../../controllers/registration/SchoolPeople");
const roles = require("../../controllers/registration/TeacherRoles");
const { needs } = require("../../utils/teacherAccess");
const { myAccess } = require("../../controllers/registration/TeacherAccess");

router.use(enforceTenant);

router.get("/count/school/:school_id", getTeacherCountBySchoolId);

// Teacher roles: a teacher can hold several (head teacher, academic, discipline, class teacher
// of a whole class or of a sub-class).
router.get("/me/access", myAccess); // what the signed-in user may see and do
// head and academic teachers choose class teachers too (assignRole / removeRole refuse other roles for them)
const classTeacherEditors = needs((a) => a.admin || a.head || a.academic);
router.get("/list", moduleGuard("registration"), classTeacherEditors, roles.listTeachers);
router.post("/roles", moduleGuard("registration"), classTeacherEditors, roles.assignRole);
router.delete("/roles/:id", moduleGuard("registration"), classTeacherEditors, roles.removeRole);
router.get("/user/:userId/roles", moduleGuard("registration"), requireRole("ADMIN"), roles.getTeacherRoles);

// School admin: create / load / edit a teacher. The school always comes from the token.
router.post("/", moduleGuard("registration"), requireRole("ADMIN"), people.createTeacher);
router.get("/user/:userId", moduleGuard("registration"), requireRole("ADMIN"), people.getTeacher);
router.put("/user/:userId", moduleGuard("registration"), requireRole("ADMIN"), people.updateTeacher);

module.exports = router;
