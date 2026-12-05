// A teacher can hold several roles at once. Each row is one role of one teacher:
//   HEAD_TEACHER / ACADEMIC / DISCIPLINE  - school-wide, no class
//   CLASS_TEACHER                         - for a whole class (class_level_id, no sub-class)
//                                           or for one sub-class (class_level_id + sub_class_level_id)
// NORMAL is what every teacher is by default, so it is never stored as a row.
module.exports = (sequelize, DataTypes) => {
  return TeacherRole = sequelize.define(
    "reg_teacher_roles",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      teacher_id: {
        type: DataTypes.UUID,
        references: { model: "reg_teachers", key: "id" },
        allowNull: false,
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
      role: {
        type: DataTypes.ENUM(
        "HEAD_TEACHER",
        "ACADEMIC",
        "DISCIPLINE",
        "CLASS_TEACHER",
        "NORMAL",
        ),
        defaultValue: "NORMAL",
        allowNull: false,
      },
    },
    {
      tableName: "reg_teacher_roles",
    },
  );
};
