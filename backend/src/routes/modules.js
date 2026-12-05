const router = require("express").Router();
const { getSchoolModules, updateSchoolModules } = require("../controllers/Module");
const { authenticateToken } = require("../middleware/auth");

router.get("/:school_id", authenticateToken, getSchoolModules);
router.patch("/:school_id", authenticateToken, updateSchoolModules);

module.exports = router;
