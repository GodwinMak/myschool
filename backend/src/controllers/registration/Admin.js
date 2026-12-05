const db = require("../../models");
const Admin = db.admin;
const User = db.user;

exports.getAdminById = async (req, res) => {
  try {
    const admin = await Admin.findByPk(req.params.id, {
      include: [
        {
          model: db.user,
          required: false
        }
      ]
    });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.findAll({
      include: [
        {
          model: User,
          required: false
        }
      ]
    });
    res.status(200).json({ admins });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve admins", error: error.message });
  }
};
