// A phone that wants chat notifications: one Expo push token per device, owned by a user.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "push_tokens",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, allowNull: false },
      token: { type: DataTypes.STRING(200), allowNull: false, unique: true },
      platform: { type: DataTypes.STRING(20), allowNull: true },
    },
    { tableName: "push_tokens", timestamps: true, indexes: [{ fields: ["user_id"] }] }
  );
