"use strict";
const { DataTypes } = require("sequelize");

// @mentions in group chats: the user ids tagged in a message (JSON text).
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("chat_messages");
    if (!cols.mentions) await queryInterface.addColumn("chat_messages", "mentions", { type: DataTypes.TEXT, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("chat_messages", "mentions");
  },
};
