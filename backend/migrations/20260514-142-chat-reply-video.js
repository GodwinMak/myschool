"use strict";
const { DataTypes } = require("sequelize");

// Replying to a message (WhatsApp style): a message may point at the message it answers.
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("chat_messages");
    if (!cols.reply_to_id) await queryInterface.addColumn("chat_messages", "reply_to_id", { type: DataTypes.UUID, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("chat_messages", "reply_to_id");
  },
};
