const express = require("express");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const { authenticateToken } = require("../../middleware/auth");
const db = require("../../models");

const router = express.Router();
const SystemAdmin = db.system_admin;

const isSystemAdmin = (req) =>
  ["SYSTEM ADMIN", "SYSTEM_ADMIN"].includes(req.user?.role);

router.get("/me", authenticateToken, async (req, res) => {
  if (!isSystemAdmin(req)) return res.status(403).json({ message: "Forbidden" });
  try {
    const admin = await SystemAdmin.findByPk(req.user.id, {
      attributes: ["id", "username", "email", "role", "status"]
    });
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    return res.json({ admin });
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: "Failed to load admin", error: error.message });
  }
});

router.patch("/profile", authenticateToken, async (req, res) => {
  if (!isSystemAdmin(req)) return res.status(403).json({ message: "Forbidden" });
  try {
    const { username, email } = req.body;
    const admin = await SystemAdmin.findByPk(req.user.id);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    if (email) {
      const existing = await SystemAdmin.findOne({
        where: {
          email,
          id: { [Op.ne]: admin.id }
        }
      });
      if (existing) {
        return res.status(409).json({ message: "Email already in use" });
      }
    }

    await admin.update({
      username: username ?? admin.username,
      email: email ?? admin.email
    });

    return res.json({ message: "Profile updated", admin });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
});

router.patch("/password", authenticateToken, async (req, res) => {
  if (!isSystemAdmin(req)) return res.status(403).json({ message: "Forbidden" });
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({ message: "Current and new password are required" });
    }

    const admin = await SystemAdmin.findByPk(req.user.id);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const isValid = await bcrypt.compare(current_password, admin.password);
    if (!isValid) return res.status(401).json({ message: "Current password is incorrect" });

    const hashed = await bcrypt.hash(new_password, 10);
    await admin.update({ password: hashed });

    return res.json({ message: "Password updated" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update password", error: error.message });
  }
});

router.patch("/deactivate", authenticateToken, async (req, res) => {
  if (!isSystemAdmin(req)) return res.status(403).json({ message: "Forbidden" });
  try {
    const admin = await SystemAdmin.findByPk(req.user.id);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    await admin.update({ status: false });
    return res.json({ message: "Account deactivated" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to deactivate account", error: error.message });
  }
});

module.exports = router;
