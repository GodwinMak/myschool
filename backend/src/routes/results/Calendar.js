const router = require("express").Router();
const moduleGuard = require("../../middleware/moduleGuard");
const { enforceTenant } = require("../../middleware/tenant");
const c = require("../../controllers/results/Calendar");

router.use(enforceTenant);
// Everyone in the school reads; the controllers let only the school admin change.
router.get("/", moduleGuard("results"), c.list);
router.post("/", moduleGuard("results"), c.create);
router.put("/:id", moduleGuard("results"), c.update);
router.delete("/:id", moduleGuard("results"), c.remove);

module.exports = router;
