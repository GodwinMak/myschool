// What the class teacher (and the head teacher) wrote on a student's report card for one kind of
// exam in one year (and term). Blank = the card prints its usual lines.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "res_report_comments",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      student_id: { type: DataTypes.UUID, allowNull: false },
      exam_type_id: { type: DataTypes.UUID, allowNull: false },
      exam_year: { type: DataTypes.INTEGER, allowNull: false },
      term_id: { type: DataTypes.UUID, allowNull: true },
      class_teacher_comment: { type: DataTypes.TEXT, allowNull: true },
      head_teacher_comment: { type: DataTypes.TEXT, allowNull: true },
      updated_by: { type: DataTypes.UUID, allowNull: true },
    },
    { tableName: "res_report_comments", timestamps: true, indexes: [{ fields: ["student_id", "exam_type_id", "exam_year"] }] }
  );
