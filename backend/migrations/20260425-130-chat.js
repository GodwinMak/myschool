"use strict";
const { DataTypes } = require("sequelize");

// Teacher <-> parent chat: conversations, who is in them, and the messages.
module.exports = {
  async up(queryInterface) {
    const have = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (!have.includes("chat_conversations")) {
      await queryInterface.createTable("chat_conversations", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        school_id: { type: DataTypes.UUID, allowNull: false },
        type: { type: DataTypes.ENUM("DIRECT", "GROUP"), allowNull: false },
        title: { type: DataTypes.STRING(100), allowNull: true },
        created_by: { type: DataTypes.UUID, allowNull: false },
        direct_key: { type: DataTypes.STRING(80), allowNull: true },
        last_message_at: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("chat_conversations", ["school_id", "direct_key"]);
    }
    if (!have.includes("chat_members")) {
      await queryInterface.createTable("chat_members", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        conversation_id: { type: DataTypes.UUID, allowNull: false },
        user_id: { type: DataTypes.UUID, allowNull: false },
        role: { type: DataTypes.ENUM("OWNER", "MEMBER"), allowNull: false, defaultValue: "MEMBER" },
        last_read_at: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("chat_members", ["conversation_id", "user_id"], { unique: true });
      await queryInterface.addIndex("chat_members", ["user_id"]);
    }
    if (!have.includes("chat_messages")) {
      await queryInterface.createTable("chat_messages", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        conversation_id: { type: DataTypes.UUID, allowNull: false },
        sender_id: { type: DataTypes.UUID, allowNull: false },
        body: { type: DataTypes.TEXT, allowNull: false },
        createdAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("chat_messages", ["conversation_id", "createdAt"]);
    }
  },
  async down(queryInterface) {
    await queryInterface.dropTable("chat_messages");
    await queryInterface.dropTable("chat_members");
    await queryInterface.dropTable("chat_conversations");
  },
};
