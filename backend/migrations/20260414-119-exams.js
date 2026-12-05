"use strict";
// Exam types (built-in + school's own), exams per subject / class / sub-class, and results.
// An older res_exams table (exam_name enum, no school) is kept as res_exams_legacy.
const { DataTypes } = require("sequelize");

const tables = async (q) => (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName || t.name));
const uuid = (ref, extra = {}) => ({ type: DataTypes.UUID, references: { model: ref, key: "id" }, ...extra });

module.exports = {
  async up(q) {
    let have = await tables(q);
    if (have.includes("res_exams")) {
      const cols = await q.describeTable("res_exams");
      if (!cols.school_id) {
        await q.renameTable("res_exams", "res_exams_legacy");
        have = await tables(q);
      }
    }
    if (!have.includes("res_exam_types")) {
      await q.createTable("res_exam_types", {
        id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
        school_id: uuid("reg_schools", { allowNull: false, onDelete: "CASCADE" }),
        name: { type: DataTypes.STRING(60), allowNull: false },
        is_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      });
      await q.addIndex("res_exam_types", ["school_id", "name"], { unique: true, name: "uq_exam_type_name" });
    }
    if (!have.includes("res_exams")) {
      await q.createTable("res_exams", {
        id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
        school_id: uuid("reg_schools", { allowNull: false, onDelete: "CASCADE" }),
        exam_type_id: uuid("res_exam_types", { allowNull: false }),
        term_id: uuid("res_terms", { allowNull: true, onDelete: "SET NULL" }),
        exam_year: { type: DataTypes.INTEGER, allowNull: false },
        subject_id: uuid("res_subjects", { allowNull: false }),
        class_level_id: uuid("reg_class_levels", { allowNull: false }),
        sub_class_level_id: uuid("reg_sub_class_levels", { allowNull: true }),
        exam_date: { type: DataTypes.DATEONLY, allowNull: false },
        max_marks: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 100 },
        createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      });
      await q.addIndex("res_exams", ["school_id", "exam_year", "exam_type_id"], { name: "ix_exam_school_year_type" });
      await q.addIndex("res_exams", ["class_level_id", "sub_class_level_id"], { name: "ix_exam_class" });
    }
    if (!have.includes("res_exam_results")) {
      await q.createTable("res_exam_results", {
        id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
        exam_id: uuid("res_exams", { allowNull: false, onDelete: "CASCADE" }),
        student_id: uuid("reg_students", { allowNull: false, onDelete: "CASCADE" }),
        marks: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
        grade: { type: DataTypes.STRING(5), allowNull: true },
        points: { type: DataTypes.DECIMAL(3, 1), allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      });
      await q.addIndex("res_exam_results", ["exam_id", "student_id"], { unique: true, name: "uq_exam_student" });
    }
  },
  async down(q) {
    const have = await tables(q);
    for (const t of ["res_exam_results", "res_exams", "res_exam_types"]) if (have.includes(t)) await q.dropTable(t);
    if (have.includes("res_exams_legacy")) await q.renameTable("res_exams_legacy", "res_exams");
  },
};
