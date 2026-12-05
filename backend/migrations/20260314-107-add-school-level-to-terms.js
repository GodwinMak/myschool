"use strict";

const { DataTypes } = require("sequelize");

const columnExists = async (queryInterface, tableName, columnName) => {
  const table = await queryInterface.describeTable(tableName);
  return Object.prototype.hasOwnProperty.call(table, columnName);
};

module.exports = {
  async up(queryInterface) {
    const tableName = "res_terms";
    if (await columnExists(queryInterface, tableName, "school_level")) return;
    await queryInterface.addColumn(tableName, "school_level", {
      type: DataTypes.ENUM("PRIMARY", "O-Level", "A-Level"),
      allowNull: false,
      defaultValue: "PRIMARY"
    });
  },

  async down(queryInterface) {
    const tableName = "res_terms";
    if (!(await columnExists(queryInterface, tableName, "school_level"))) return;
    await queryInterface.removeColumn(tableName, "school_level");
  }
};
