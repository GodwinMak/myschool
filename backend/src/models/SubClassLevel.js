module.exports = (sequelize, DataTypes) => {
  return (SubClassLevel = sequelize.define(
    "reg_sub_class_levels",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      class_level_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_class_levels", key: "id" },
      },
      name: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
    },
    {
      tableName: "reg_sub_class_levels",
    },
  ));
};
