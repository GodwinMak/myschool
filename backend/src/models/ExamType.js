// Kinds of exam a school holds (Monthly Test, Mid-term...). There are no built-in types:
// each school creates its own. is_default is kept only for old rows and is always false now.
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "res_exam_types",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_schools", key: "id" } },
      name: { type: DataTypes.STRING(60), allowNull: false },
      is_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: "res_exam_types", indexes: [{ unique: true, fields: ["school_id", "name"], name: "uq_exam_type_name" }] },
  );
};
