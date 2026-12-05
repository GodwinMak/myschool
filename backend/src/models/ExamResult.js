module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "res_exam_results",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      exam_id: { type: DataTypes.UUID, allowNull: false, references: { model: "res_exams", key: "id" } },
      student_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_students", key: "id" } },
      marks: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
      grade: { type: DataTypes.STRING(5), allowNull: true },
      points: { type: DataTypes.DECIMAL(3, 1), allowNull: true },
    },
    { tableName: "res_exam_results", indexes: [{ unique: true, fields: ["exam_id", "student_id"], name: "uq_exam_student" }] },
  );
};
