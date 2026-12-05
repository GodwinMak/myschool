"use strict";

const { DataTypes } = require("sequelize");

const tableExists = async (queryInterface, tableName) => {
  const tables = await queryInterface.showAllTables();
  return tables
    .map((table) => (typeof table === "string" ? table : table.tableName || table.name))
    .includes(tableName);
};

const columnExists = async (queryInterface, tableName, columnName) => {
  const table = await queryInterface.describeTable(tableName);
  return Object.prototype.hasOwnProperty.call(table, columnName);
};

const createTableIfMissing = async (queryInterface, tableName, schema) => {
  if (await tableExists(queryInterface, tableName)) return;
  await queryInterface.createTable(tableName, schema);
};

module.exports = {
  async up(queryInterface) {
    await createTableIfMissing(queryInterface, "reg_sub_class_levels", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      class_level_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_class_levels", key: "id" }
      },
      name: { type: DataTypes.STRING(10), allowNull: false }
    });

    if (await columnExists(queryInterface, "reg_class_levels", "sufix")) {
      await queryInterface.removeColumn("reg_class_levels", "sufix");
    }

    const hasIndex = await tableExists(queryInterface, "reg_sub_class_levels");
    if (hasIndex) {
      await queryInterface.addIndex("reg_sub_class_levels", ["class_level_id", "name"], {
        unique: true,
        name: "reg_sub_class_levels_class_name_unique"
      });
    }
  },

  async down(queryInterface) {
    if (await tableExists(queryInterface, "reg_sub_class_levels")) {
      await queryInterface.dropTable("reg_sub_class_levels");
    }

    if (!(await columnExists(queryInterface, "reg_class_levels", "sufix"))) {
      await queryInterface.addColumn("reg_class_levels", "sufix", {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: ""
      });
    }
  }
};
