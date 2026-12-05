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
    await createTableIfMissing(queryInterface, "asn_home_assignments", {
      id: { type: DataTypes.UUID, primaryKey: true },
      subject_id: { type: DataTypes.UUID, references: { model: "res_subjects", key: "id" } },
      class_level_id: { type: DataTypes.UUID, references: { model: "reg_class_levels", key: "id" } },
      description: { type: DataTypes.TEXT },
      instructions: { type: DataTypes.JSON },
      file_path: { type: DataTypes.TEXT },
      start_datetime: { type: DataTypes.DATE },
      end_datetime: { type: DataTypes.DATE }
    });
  },

  async down(queryInterface) {
    if (await tableExists(queryInterface, "asn_home_assignments")) {
      await queryInterface.dropTable("asn_home_assignments");
    }
  }
};
