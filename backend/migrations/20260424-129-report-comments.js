"use strict";

const { DataTypes } = require("sequelize");

// Comments written on a student's report card by the class teacher and the head teacher.
module.exports = {
  async up(queryInterface) {
    const tables = await queryInterface.showAllTables();
    if (tables.map((t) => (typeof t === "string" ? t : t.tableName)).includes("res_report_comments")) return;
    await queryInterface.createTable("res_report_comments", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      student_id: { type: DataTypes.UUID, allowNull: false },
      exam_type_id: { type: DataTypes.UUID, allowNull: false },
      exam_year: { type: DataTypes.INTEGER, allowNull: false },
      term_id: { type: DataTypes.UUID, allowNull: true },
      class_teacher_comment: { type: DataTypes.TEXT, allowNull: true },
      head_teacher_comment: { type: DataTypes.TEXT, allowNull: true },
      updated_by: { type: DataTypes.UUID, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false, },
      updatedAt: { type: DataTypes.DATE, allowNull: false, },
    });
    await queryInterface.addIndex("res_report_comments", ["student_id", "exam_type_id", "exam_year"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("res_report_comments");
  },
};
