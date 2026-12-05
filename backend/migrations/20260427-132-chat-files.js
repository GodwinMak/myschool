"use strict";
const { DataTypes } = require("sequelize");

// Files and photos sent in chat: name, type, size and where the file is stored.
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("chat_messages");
    const add = async (name, def) => { if (!cols[name]) await queryInterface.addColumn("chat_messages", name, def); };
    await add("file_name", { type: DataTypes.STRING(255), allowNull: true });
    await add("file_mime", { type: DataTypes.STRING(120), allowNull: true });
    await add("file_size", { type: DataTypes.INTEGER, allowNull: true });
    await add("file_key", { type: DataTypes.STRING(255), allowNull: true });
  },
  async down(queryInterface) {
    for (const c of ["file_key", "file_size", "file_mime", "file_name"]) await queryInterface.removeColumn("chat_messages", c);
  },
};
