"use strict";
const { DataTypes } = require("sequelize");

// Delete a message: for everyone (chat_messages.deleted_at) or just for me (chat_message_hides).
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("chat_messages");
    if (!cols.deleted_at) await queryInterface.addColumn("chat_messages", "deleted_at", { type: DataTypes.DATE, allowNull: true });
    const tables = await queryInterface.showAllTables();
    if (!tables.map((t) => (typeof t === "string" ? t : t.tableName)).includes("chat_message_hides")) {
      await queryInterface.createTable("chat_message_hides", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        message_id: { type: DataTypes.UUID, allowNull: false },
        conversation_id: { type: DataTypes.UUID, allowNull: false },
        user_id: { type: DataTypes.UUID, allowNull: false },
        createdAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("chat_message_hides", ["message_id", "user_id"], { unique: true, name: "chat_message_hides_msg_user" });
      await queryInterface.addIndex("chat_message_hides", ["conversation_id", "user_id"], { name: "chat_message_hides_conv_user" });
    }
  },
  async down(queryInterface) {
    await queryInterface.dropTable("chat_message_hides");
    await queryInterface.removeColumn("chat_messages", "deleted_at");
  },
};
