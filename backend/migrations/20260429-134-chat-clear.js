"use strict";
const { DataTypes } = require("sequelize");

// "Delete chat" for one person: history before cleared_at is hidden from them only.
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("chat_members");
    if (!cols.cleared_at) await queryInterface.addColumn("chat_members", "cleared_at", { type: DataTypes.DATE, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("chat_members", "cleared_at");
  },
};
