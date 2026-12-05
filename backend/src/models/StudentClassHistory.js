module.exports = (sequelize, DataTypes) => {
  return StudentClassHistory = sequelize.define(
    "reg_student_class_historys",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      student_id: {
        type: DataTypes.UUID,
        references: { model: "reg_students", key: "id" },
      },
      class_level_id: {
        type: DataTypes.UUID,
        references: { model: "reg_class_levels", key: "id" },
        allowNull: true,
      },
      sub_class_level_id: {
        type: DataTypes.UUID,
        references: { model: "reg_sub_class_levels", key: "id" },
        allowNull: true,
      },
      academic_year: DataTypes.INTEGER,
      status: {
        type: DataTypes.ENUM("CURRENT", "COMPLETED"),
        defaultValue: "CURRENT",
      },
    },
    {
      tableName: "reg_student_class_historys",
    },
  );
};
