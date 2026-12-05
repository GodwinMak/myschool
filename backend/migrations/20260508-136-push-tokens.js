"use strict";
const { DataTypes } = require("sequelize");

// Expo push tokens, so the phone gets a notification for new chat messages.
module.exports = {
  async up(queryInterface) {
    const tables = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (tables.includes("push_tokens")) return;
    await queryInterface.createTable("push_tokens", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, allowNull: false },
      token: { type: DataTypes.STRING(200), allowNull: false, unique: true },
      platform: { type: DataTypes.STRING(20), allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false },
    });
    await queryInterface.addIndex("push_tokens", ["user_id"], { name: "push_tokens_user" });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("push_tokens");
  },
};
