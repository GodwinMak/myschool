const router = require("express").Router();
const moduleGuard = require("../../middleware/moduleGuard");
const { enforceTenant } = require("../../middleware/tenant");
const c = require("../../controllers/results/Subject");
const a = require("../../controllers/results/SubjectAllocation");
const cs = require("../../controllers/results/ClassSubject");

router.use(enforceTenant);

// Any user of the school can read; the controller restricts writes to the school admin.
router.get("/overview", moduleGuard("results"), c.getOverview);
router.get("/class-subjects", moduleGuard("results"), cs.list);
router.put("/class-subjects", moduleGuard("results"), cs.set);
// who teaches what: the admin, and the head and academic teachers
const { needs } = require("../../utils/teacherAccess");
const allocators = needs((x) => x.admin || x.head || x.academic);
router.get("/allocations", moduleGuard("results"), allocators, a.list);
router.post("/allocations/set", moduleGuard("results"), allocators, a.set);
router.post("/necta", moduleGuard("results"), c.addNecta);
router.post("/", moduleGuard("results"), c.addCustom);
router.put("/:id", moduleGuard("results"), c.updateSubject);
router.delete("/:id", moduleGuard("results"), c.deleteSubject);

module.exports = router;
