const router = require("express").Router();
const moduleGuard = require("../../middleware/moduleGuard");
const { enforceTenant } = require("../../middleware/tenant");
const t = require("../../controllers/results/ExamType");
const e = require("../../controllers/results/Exam");
const a = require("../../controllers/results/Academic");

router.use(enforceTenant);

// Writes: the admin, and the head and academic teachers. Entering marks is also open to the
// teacher of that subject (the controller checks which exam).
const { needs } = require("../../utils/teacherAccess");
const editors = needs((x) => x.admin || x.head || x.academic);

// Reads: school admin and teachers. Writes: school admin (the controllers check).
router.get("/options", moduleGuard("results"), e.options);
router.get("/types", moduleGuard("results"), t.list);
router.post("/types", moduleGuard("results"), editors, t.create);
router.put("/types/:id", moduleGuard("results"), editors, t.update);
router.delete("/types/:id", moduleGuard("results"), editors, t.remove);

router.get("/academic/results", moduleGuard("results"), a.classResults);
router.get("/academic/students", moduleGuard("results"), a.findStudents);
router.get("/academic/student/:id", moduleGuard("results"), a.studentReport);
router.put("/academic/comment", moduleGuard("results"), a.saveComment);

router.get("/", moduleGuard("results"), e.list);
router.post("/", moduleGuard("results"), editors, e.create);
router.get("/:id/marks", moduleGuard("results"), e.getMarks);
router.put("/:id/marks", moduleGuard("results"), e.saveMarks);
router.put("/:id", moduleGuard("results"), editors, e.update);
router.delete("/:id", moduleGuard("results"), editors, e.remove);

module.exports = router;
