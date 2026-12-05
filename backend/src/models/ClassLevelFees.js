
module.exports = (sequelize, DataTypes) => {
  return (ClassLevelFees = sequelize.define(
    "fin_class_level_fees",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      class_level_id: {
        type: DataTypes.UUID,
        references: { model: "reg_class_levels", key: "id" },
        onDelete: "CASCADE",
        allowNull: false,
      },
      amount: {type: DataTypes.DECIMAL(10, 2), allowNull: false},
    },
    {
      tableName: "fin_class_level_fees",
    },
  ));
};
