const router = require("express").Router();
const { authenticateToken } = require("../../middleware/auth");
const { requireSystemAdmin } = require("../../middleware/systemAdmin");
const { register, login, createSystemAdmin, changePassword, changeMyPassword, updateUser } = require("../../controllers/registration/authController");

router.post("/login", login);

// change-password is public on purpose (it is the "set your password" page opened from an
// emailed link) but the controller requires the one-time token from that link.
router.post("/change-password", changePassword);

// Everything below needs a logged-in user; the controllers check what that user may do.
router.post("/change-my-password", authenticateToken, changeMyPassword);
router.post("/register", authenticateToken, register);
router.patch("/update-user/:id", authenticateToken, updateUser);
router.post("/create-system-admin", authenticateToken, requireSystemAdmin, createSystemAdmin);

module.exports = router;
