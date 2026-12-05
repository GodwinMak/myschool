"use strict";
const { DataTypes } = require("sequelize");

// Announcements (head/academic/discipline teachers and the admin write to parents and/or teachers)
// and a per-person notification inbox (announcements and event reminders).
module.exports = {
  async up(queryInterface) {
    const tables = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (!tables.includes("announcements")) {
      await queryInterface.createTable("announcements", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        school_id: { type: DataTypes.UUID, allowNull: false },
        author_id: { type: DataTypes.UUID, allowNull: false },
        author_name: { type: DataTypes.STRING(150), allowNull: true },
        author_role: { type: DataTypes.STRING(40), allowNull: true },
        title: { type: DataTypes.STRING(150), allowNull: false },
        body: { type: DataTypes.TEXT, allowNull: false },
        audience: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "ALL" },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("announcements", ["school_id", "createdAt"], { name: "ix_ann_school_created" });
    }
    if (!tables.includes("notifications")) {
      await queryInterface.createTable("notifications", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        user_id: { type: DataTypes.UUID, allowNull: false },
        school_id: { type: DataTypes.UUID, allowNull: true },
        type: { type: DataTypes.STRING(20), allowNull: false },
        title: { type: DataTypes.STRING(200), allowNull: false },
        body: { type: DataTypes.STRING(500), allowNull: true },
        ref_id: { type: DataTypes.UUID, allowNull: true },
        dedupe_key: { type: DataTypes.STRING(120), allowNull: true },
        read_at: { type: DataTypes.DATE, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("notifications", ["user_id", "createdAt"], { name: "ix_notif_user_created" });
      await queryInterface.addIndex("notifications", ["user_id", "dedupe_key"], { name: "uq_notif_user_key", unique: true });
    }
  },
  async down(queryInterface) {
    await queryInterface.dropTable("notifications");
    await queryInterface.dropTable("announcements");
  },
};
