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
    await createTableIfMissing(queryInterface, "fin_class_level_fees", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      class_level_id: { type: DataTypes.UUID, references: { model: "reg_class_levels", key: "id" } },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
    });

    await createTableIfMissing(queryInterface, "fin_student_fee_accounts", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      student_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_students", key: "id" }
      },
      class_level_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_class_levels", key: "id" }
      },
      total_amount: { type: DataTypes.DECIMAL(10, 2) },
      paid_amount: { type: DataTypes.DECIMAL(10, 2) },
      balance: { type: DataTypes.DECIMAL(10, 2) }
    });

    await createTableIfMissing(queryInterface, "fin_fee_payments", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      student_fee_account_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "fin_student_fee_accounts", key: "id" }
      },
      amount_paid: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      payment_method: { type: DataTypes.ENUM("CASH", "MOBILE_MONEY", "BANK"), allowNull: false },
      reference_no: { type: DataTypes.STRING(100), allowNull: true },
      payment_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
    });
  },

  async down(queryInterface) {
    const tables = ["fin_fee_payments", "fin_student_fee_accounts", "fin_class_level_fees"];
    for (const tableName of tables) {
      if (await tableExists(queryInterface, tableName)) {
        await queryInterface.dropTable(tableName);
      }
    }
  }
};
