"use strict";
const { DataTypes } = require("sequelize");

// Announcements can go to chosen people (audience SELECTED): one row per person who may see it.
module.exports = {
  async up(queryInterface) {
    const tables = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (!tables.includes("announcement_recipients")) {
      await queryInterface.createTable("announcement_recipients", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        announcement_id: { type: DataTypes.UUID, allowNull: false },
        user_id: { type: DataTypes.UUID, allowNull: false },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("announcement_recipients", ["announcement_id", "user_id"], { name: "uq_annrec_ann_user", unique: true });
      await queryInterface.addIndex("announcement_recipients", ["user_id"], { name: "ix_annrec_user" });
    }
  },
  async down(queryInterface) {
    await queryInterface.dropTable("announcement_recipients");
  },
};
