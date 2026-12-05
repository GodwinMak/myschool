const router = require("express").Router();
const moduleGuard = require("../../middleware/moduleGuard");
const { enforceTenant, requireRole } = require("../../middleware/tenant");
const { needs } = require("../../utils/teacherAccess");
// the head teacher can look at finance (never change it)
const viewers = needs((a) => a.admin || a.head);
const {
  createFeePayment,
  getFeePaymentById,
  updateFeePayment,
  deleteFeePayment,
} = require("../../controllers/finance/FeePayment");
const { getSettings, updateSettings } = require("../../controllers/finance/Settings");
const { listStudents, getStatement, saveItems } = require("../../controllers/finance/StudentFees");
const { getStructure, saveStructure, deleteStructure } = require("../../controllers/finance/Structure");

// authenticateToken is applied in server.js, so req.user is set here.
router.use(moduleGuard("finance"), enforceTenant);

// Settings > Financial configuration (school admin; the school comes from the token).
router.get("/settings", viewers, getSettings);
router.put("/settings", requireRole("ADMIN"), updateSettings);

// Fee structure of an academic year (school fees by instalment + other fees).
router.get("/structure", viewers, getStructure);
router.put("/structure", requireRole("ADMIN"), saveStructure);
router.delete("/structure", requireRole("ADMIN"), deleteStructure);

// Read: school admins (parents/teachers do not see school-wide finances).
router.get("/students", viewers, listStudents);
router.get("/students/:id", viewers, getStatement);
router.get("/payments/:id", viewers, getFeePaymentById);

// Write: school admins only.
router.put("/students/:id/items", requireRole("ADMIN"), saveItems);
router.post("/payments", requireRole("ADMIN"), createFeePayment);
router.put("/payments/:id", requireRole("ADMIN"), updateFeePayment);
router.delete("/payments/:id", requireRole("ADMIN"), deleteFeePayment);

module.exports = router;
