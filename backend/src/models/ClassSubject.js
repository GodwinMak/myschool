// "This class takes this subject". sub_class_level_id NULL = the whole class (every sub-class
// of it); otherwise only that sub-class takes it. Teachers are allocated afterwards, and only
// for subjects a class actually takes (res_subject_class_levels).
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "res_class_subjects",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      subject_id: { type: DataTypes.UUID, allowNull: false, references: { model: "res_subjects", key: "id" } },
      class_level_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_class_levels", key: "id" } },
      sub_class_level_id: { type: DataTypes.UUID, allowNull: true, references: { model: "reg_sub_class_levels", key: "id" } },
    },
    { tableName: "res_class_subjects", timestamps: false }
  );
