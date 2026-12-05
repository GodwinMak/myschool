const db = require("../../models");
const Teacher = db.teacher;
const User = db.user;
const TeacherRole = db.teacher_role;

exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id, {
      include: [
        {
          model: User,
          required: false
        }
      ]
    });
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    res.status(200).json(teacher);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.findAll({
      include: [
        {
          model: User,
          required: false
        },
        {
          model: TeacherRole,
          required: false
        }
      ]
    });
    res.status(200).json({ teachers });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve teachers", error: error.message });
  }
};

exports.getTeacherCount = async (req, res) => {
  try {
    const count = await Teacher.count();
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve teacher count", error: error.message });
  }
};

exports.getTeacherCountBySchoolId = async (req, res) => {
  try {
    const { school_id } = req.params;
    const count = await Teacher.count({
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
    res.status(500).json({ message: "Failed to retrieve teacher count by school", error: error.message });
  }
};
