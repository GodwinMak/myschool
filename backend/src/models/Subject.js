// A subject a school teaches at one level. source = NECTA (picked from the ministry list,
// code and name locked) or CUSTOM (the school's own).
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "res_subjects",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, references: { model: "reg_schools", key: "id" } },
      school_level: { type: DataTypes.STRING(10), allowNull: false },
      subject_name: { type: DataTypes.STRING(100), allowNull: false },
      subject_code: { type: DataTypes.STRING(20), allowNull: true },
      source: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "CUSTOM" },
    },
    { tableName: "res_subjects", timestamps: false }
  );
