module.exports = (sequelize, DataTypes) => {
  return Token = sequelize.define(
    "reg_tokens",
    {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    token:{
        type: DataTypes.STRING,
        allowNull: false
    }
    },
    {
      tableName: "reg_tokens"
    }
  );
};
