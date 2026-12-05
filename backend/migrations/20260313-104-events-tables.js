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
    await createTableIfMissing(queryInterface, "evt_events", {
      id: { type: DataTypes.UUID, primaryKey: true },
      event_name: { type: DataTypes.STRING(150) },
      school_id: { type: DataTypes.UUID, references: { model: "reg_schools", key: "id" } },
      start_datetime: { type: DataTypes.DATE },
      end_datetime: { type: DataTypes.DATE }
    });

    await createTableIfMissing(queryInterface, "evt_on_duty_week", {
      id: { type: DataTypes.UUID, primaryKey: true },
      teacher_id: { type: DataTypes.UUID, references: { model: "reg_teachers", key: "id" } },
      start_date: { type: DataTypes.DATE },
      end_date: { type: DataTypes.DATE }
    });
  },

  async down(queryInterface) {
    const tables = ["evt_on_duty_week", "evt_events"];
    for (const tableName of tables) {
      if (await tableExists(queryInterface, tableName)) {
        await queryInterface.dropTable(tableName);
      }
    }
  }
};
