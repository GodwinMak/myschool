"use strict";
const { DataTypes } = require("sequelize");

// "Delivered" ticks: when did this member's device last receive the conversation's messages.
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("chat_members");
    if (!cols.last_delivered_at) await queryInterface.addColumn("chat_members", "last_delivered_at", { type: DataTypes.DATE, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("chat_members", "last_delivered_at");
  },
};
