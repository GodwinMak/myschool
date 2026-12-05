const router = require("express").Router();
const moduleGuard = require("../../middleware/moduleGuard");
const { enforceTenant, requireRole } = require("../../middleware/tenant");
const {
  getGradeRanges,
  createGradeRange,
  updateGradeRange,
  deleteGradeRange,
  bulkUpsertGradeRanges,
  getPresets,
  applyPreset
} = require("../../controllers/results/Grade");

// Static paths first, so "/presets/list" is not captured by "/:school_id".
router.get("/presets/list", moduleGuard("results"), getPresets);
router.post("/apply-preset", moduleGuard("results"), enforceTenant, requireRole("ADMIN"), applyPreset);

router.get("/:school_id", moduleGuard("results"), enforceTenant, getGradeRanges);
router.post("/create", moduleGuard("results"), enforceTenant, requireRole("ADMIN"), createGradeRange);
router.put("/update/:id", moduleGuard("results"), requireRole("ADMIN"), updateGradeRange);
router.delete("/delete/:id", moduleGuard("results"), requireRole("ADMIN"), deleteGradeRange);
router.post("/bulk", moduleGuard("results"), enforceTenant, requireRole("ADMIN"), bulkUpsertGradeRanges);

module.exports = router;
