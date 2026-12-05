module.exports = (sequelize, DataTypes) => {
  return Admin = sequelize.define(
    "reg_admins",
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
      tableName: "reg_admins",
    },
  );
};
