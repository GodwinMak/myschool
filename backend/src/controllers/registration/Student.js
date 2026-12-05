const db = require("../../models");

const Student = db.student;
const StudentClassHistory = db.student_class_history;
const User = db.user;
const Student_grade = db.subject_grade;
const Exam = db.exam;

exports.createStudentClassHistory = async (req, res) => {
  try {
    const { student_id, class_level_id, academic_year } = req.body;

    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const newHistory = await StudentClassHistory.create({
      student_id,
      class_level_id,
      academic_year
    });

    res.status(201).json({
      message: "Student class history created successfully",
      history: newHistory
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        {
          model: User,
          required: false
        },
        {
          model: StudentClassHistory,
          required: true,
          where: { academic_year: year }
        }
      ]
    });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [
        {
          model: User,
          required: false
        },
        {
          model: StudentClassHistory,
          required: true,
          where: { academic_year: year }
        }
      ]
    });
    res.status(200).json({ students });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve students", error: error.message });
  }
};

exports.getStudentByClassLevelId = async (req, res) => {
  try {
    const { class_level_id, year } = req.params;
    const students = await Student.findAll({
      include: [
        {
          model: User,
          required: false
        },
        {
          model: StudentClassHistory,
          required: true,
          where: {
            class_level_id: class_level_id,
            academic_year: year
          }
        }
      ]
    });
    res.status(200).json({ students });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve students", error: error.message });
  }
};

exports.getAllStudentExamResultsBySubject = async (req, res) => {
  try {
    const { subject_id, exam_id, year } = req.params;
    const results = await Student_grade.findAll({
      where: { exam_id, subject_id },
      order: [["marks", "DESC"]],
      include: [
        {
          model: Student,
          required: true,
          include: [
            {
              model: User,
              required: false
            }
          ]
        },
        {
          model: Exam,
          required: true,
          where: { exam_year: year }
        }
      ]
    });
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStudentExamResutlsByStudentId = async (req, res) => {
  try {
    const { student_id, exam_id, subject_id, year } = req.params;
    const results = await Student_grade.findAll({
      where: { student_id, exam_id, subject_id },
      include: [
        {
          model: Exam,
          required: true,
          attribute: [],
          where: { exam_year: year }
        }
      ]
    });
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStudentCount = async (req, res) => {
  try {
    const count = await Student.count();
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve student count", error: error.message });
  }
}

exports.getStudentCountBySchoolId = async (req, res) => {
  try {
    const { school_id } = req.params;
    const count = await Student.count({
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
    res.status(500).json({ message: "Failed to retrieve student count", error: error.message });
  }
}