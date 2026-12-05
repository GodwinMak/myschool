const db = require("../../models");
const Parent = db.parent;
const User = db.user;
const Student = db.student;

exports.getParentById = async (req, res) => {
  try {
    const parent = await Parent.findByPk(req.params.id, {
      include: [
        {
          model: db.user,
          required: false
        }
      ]
    });
    if (!parent) {
      return res.status(404).json({ message: "Parent not found" });
    }
    res.status(200).json(parent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllParents = async (req, res) => {
  try {
    const parents = await Parent.findAll({
      include: [
        {
          model: User,
          required: false
        }
      ]
    });
    res.status(200).json({ parents });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve parents", error: error.message });
  }
};

exports.getParentStudents = async (req, res) => {
  try {
    const parentId = req.params.id;
    const parent = await Parent.findByPk(parentId);
    if (!parent) {
      return res.status(404).json({ message: "Parent not found" });
    }
    const students = await Student.findAll({
      where: { parent_id: parentId },
      include: [
        {
          model: User,
          required: false
        }
      ]
    });
    res.status(200).json({ students });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve students for parent", error: error.message });
  }
};

exports.getParentCountBySchoolId = async (req, res) => {
  try {
    const { school_id } = req.params;
    const count = await Parent.count({
      include: [
        {
          model: User,
          required: true,
          where: { school_id }
        }
      ]
    });
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve parent count", error: error.message });
  }
}
