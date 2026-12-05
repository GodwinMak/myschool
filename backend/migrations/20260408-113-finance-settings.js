"use strict";

const { DataTypes } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    const tables = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (tables.includes("fin_school_settings")) return;
    await queryInterface.createTable("fin_school_settings", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: { model: "reg_schools", key: "id" },
        onDelete: "CASCADE",
      },
      accepted_methods: { type: DataTypes.JSON, allowNull: false },
      allow_partial_payments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("fin_school_settings");
  },
};
