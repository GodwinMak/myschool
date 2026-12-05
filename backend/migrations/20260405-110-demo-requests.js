"use strict";

const { DataTypes } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    const tables = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (tables.includes("crm_demo_requests")) return; // sequelize.sync() may have made it already
    await queryInterface.createTable("crm_demo_requests", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      school_name: { type: DataTypes.STRING(160), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: false },
      phone: { type: DataTypes.STRING(32), allowNull: false },
      region: { type: DataTypes.STRING(80), allowNull: true },
      role: { type: DataTypes.STRING(80), allowNull: true },
      student_count: { type: DataTypes.STRING(32), allowNull: true },
      message: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.ENUM("NEW", "CONTACTED", "DEMO_DONE", "CLOSED"), allowNull: false, defaultValue: "NEW" },
      ip: { type: DataTypes.STRING(64), allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("crm_demo_requests");
  },
};
