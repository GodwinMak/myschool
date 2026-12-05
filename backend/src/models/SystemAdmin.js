module.exports = (sequelize, DataTypes) => {
  return Admin = sequelize.define(
    "reg_system_admins",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false
      },
      role:{
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "SYSTEM ADMIN"
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      }
    },
    {
      tableName: "reg_system_admins",
    },
  );
};