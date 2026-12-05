// "This teacher teaches this subject to this class" (or to one sub-class of it).
// sub_class_level_id NULL = the whole class (every sub-class of a split class).
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "res_subject_class_levels",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      subject_id: { type: DataTypes.UUID, allowNull: false, references: { model: "res_subjects", key: "id" } },
      class_level_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_class_levels", key: "id" } },
      sub_class_level_id: { type: DataTypes.UUID, allowNull: true, references: { model: "reg_sub_class_levels", key: "id" } },
      teacher_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_teachers", key: "id" } },
    },
    { tableName: "res_subject_class_levels", timestamps: false }
  );
