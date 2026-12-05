module.exports = (sequelize, DataTypes) => {
  return Parent = sequelize.define(
    "reg_parents",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        references: {
          model: "reg_users",
          key: "id",
        },
      },
    },
    {
      tableName: "reg_parents",
    },
  );
};
