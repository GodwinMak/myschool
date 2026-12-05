"use strict";

const { DataTypes } = require("sequelize");

const tableExists = async (queryInterface, tableName) => {
  const tables = await queryInterface.showAllTables();
  return tables.map((table) => (typeof table === "string" ? table : table.tableName || table.name))
    .includes(tableName);
};

const createTableIfMissing = async (queryInterface, tableName, schema) => {
  if (await tableExists(queryInterface, tableName)) return;
  await queryInterface.createTable(tableName, schema);
};

module.exports = {
  async up(queryInterface) {
    await createTableIfMissing(queryInterface, "chat_chats", {
      id: { type: DataTypes.UUID, primaryKey: true },
      school_id: { type: DataTypes.UUID, references: { model: "reg_schools", key: "id" } },
      type: { type: DataTypes.ENUM("PRIVATE", "GROUP") },
      class_level_id: { type: DataTypes.UUID, allowNull: true, references: { model: "reg_class_levels", key: "id" } },
      created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    });

    await createTableIfMissing(queryInterface, "chat_chat_messages", {
      id: { type: DataTypes.UUID, primaryKey: true },
      chat_id: { type: DataTypes.UUID, references: { model: "chat_chats", key: "id" } },
      sender_id: { type: DataTypes.UUID, references: { model: "reg_users", key: "id" } },
      encrypted_message: { type: DataTypes.TEXT },
      sent_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    });

    await createTableIfMissing(queryInterface, "chat_chat_participants", {
      id: { type: DataTypes.UUID, primaryKey: true },
      chat_id: { type: DataTypes.UUID, references: { model: "chat_chats", key: "id" } },
      user_id: { type: DataTypes.UUID, references: { model: "reg_users", key: "id" } }
    });
  },

  async down(queryInterface) {
    const tables = ["chat_chat_participants", "chat_chat_messages", "chat_chats"];
    for (const tableName of tables) {
      if (await tableExists(queryInterface, tableName)) {
        await queryInterface.dropTable(tableName);
      }
    }
  }
};
