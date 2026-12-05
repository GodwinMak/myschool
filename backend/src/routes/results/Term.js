const {
  createTerm,
  updateTerm,
  deleteTerm,
  getOverview,
  upsertTermSettings,
  createSchoolTermSetting,
  getSchoolTermSettingBySchoolId,
  getAllTermsBySchoolIdByYear,
} = require("../../controllers/results/Term");
const moduleGuard = require("../../middleware/moduleGuard");

const { enforceTenant, requireRole } = require("../../middleware/tenant");

const router = require("express").Router();
router.use(enforceTenant);

// Settings > Term management (school admin; the school always comes from the token)
router.get("/overview", moduleGuard("results"), requireRole("ADMIN"), getOverview);
router.put("/settings", moduleGuard("results"), requireRole("ADMIN"), upsertTermSettings);

router.post("/create-term", moduleGuard("results"), requireRole("ADMIN"), createTerm);
router.post("/create-school-term-setting", moduleGuard("results"), requireRole("ADMIN"), createSchoolTermSetting);

router.get("/get-school-term-setting/:school_id", moduleGuard("results"), getSchoolTermSettingBySchoolId);

router.get("/get-terms/:school_id/:year", moduleGuard("results"), getAllTermsBySchoolIdByYear);

router.put("/:id", moduleGuard("results"), requireRole("ADMIN"), updateTerm);
router.delete("/:id", moduleGuard("results"), requireRole("ADMIN"), deleteTerm);

module.exports = router;
