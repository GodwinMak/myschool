module.exports = (sequelize, DataTypes) => {
  return SubjectGrade = sequelize.define(
    "res_subject_grades",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      subject_id: {
        type: DataTypes.UUID,
        references: { model: "res_subjects", key: "id" },
      },
      student_id: {
        type: DataTypes.UUID,
        references: { model: "reg_students", key: "id" },
      },
      exam_id: {
        type: DataTypes.UUID,
        references: { model: "res_exams", key: "id" },
      },
      marks: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
      },
      grade: {
        type: DataTypes.STRING(5),
        allowNull: false,
      }
    },
    {
      tableName: "res_subject_grades",
    },
  );
};
