"use strict";

const { DataTypes } = require("sequelize");

// - fin_school_settings: number of instalments (typed by the admin), mobile money and bank accounts
//   to pay into; "CASH" is no longer an accepted method.
// - fin_fee_structures: the fee structure of one academic year (school fees by instalment + other fees).
module.exports = {
  async up(queryInterface) {
    const tables = (await queryInterface.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));

    const cols = await queryInterface.describeTable("fin_school_settings");
    if (!cols.installments) await queryInterface.addColumn("fin_school_settings", "installments", { type: DataTypes.INTEGER, allowNull: true });
    if (!cols.mobile_money_accounts) await queryInterface.addColumn("fin_school_settings", "mobile_money_accounts", { type: DataTypes.JSON, allowNull: true });
    if (!cols.bank_accounts) await queryInterface.addColumn("fin_school_settings", "bank_accounts", { type: DataTypes.JSON, allowNull: true });

    // keep the plan the school already chose (ONE_TERM..FOUR_TERMS -> 1..4)
    if (tables.includes("res_school_term_settings")) {
      const COUNT = { ONE_TERM: 1, TWO_TERMS: 2, THREE_TERMS: 3, FOUR_TERMS: 4 };
      const [plans] = await queryInterface.sequelize.query("SELECT school_id, payment_plan FROM res_school_term_settings");
      for (const p of plans) {
        await queryInterface.sequelize.query("UPDATE fin_school_settings SET installments = :n WHERE school_id = :id AND installments IS NULL", {
          replacements: { n: COUNT[p.payment_plan] || 1, id: p.school_id },
        });
      }
    }

    // drop CASH from accepted methods
    const [rows] = await queryInterface.sequelize.query("SELECT id, accepted_methods FROM fin_school_settings");
    for (const r of rows) {
      let list = r.accepted_methods;
      if (typeof list === "string") { try { list = JSON.parse(list); } catch { list = []; } }
      if (!Array.isArray(list)) list = [];
      const next = list.filter((m) => m !== "CASH");
      if (next.length === list.length && next.length) continue;
      await queryInterface.sequelize.query("UPDATE fin_school_settings SET accepted_methods = :m WHERE id = :id", {
        replacements: { m: JSON.stringify(next.length ? next : ["BANK", "MOBILE_MONEY"]), id: r.id },
      });
    }

    if (!tables.includes("fin_fee_structures")) {
      await queryInterface.createTable("fin_fee_structures", {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        school_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_schools", key: "id" }, onDelete: "CASCADE" },
        academic_year: { type: DataTypes.INTEGER, allowNull: false },
        installments: { type: DataTypes.JSON, allowNull: false },
        school_fees: { type: DataTypes.JSON, allowNull: false },
        other_fees: { type: DataTypes.JSON, allowNull: false },
        boarding_fees: { type: DataTypes.JSON, allowNull: true },
        notes: { type: DataTypes.TEXT, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false },
        updatedAt: { type: DataTypes.DATE, allowNull: false },
      });
      await queryInterface.addIndex("fin_fee_structures", ["school_id", "academic_year"], { unique: true, name: "uq_fee_structure_school_year" });
    } else {
      // table made by an earlier run of this migration
      const fc = await queryInterface.describeTable("fin_fee_structures");
      if (!fc.boarding_fees) await queryInterface.addColumn("fin_fee_structures", "boarding_fees", { type: DataTypes.JSON, allowNull: true });
      if (!fc.notes) await queryInterface.addColumn("fin_fee_structures", "notes", { type: DataTypes.TEXT, allowNull: true });
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable("fin_fee_structures");
    const cols = await queryInterface.describeTable("fin_school_settings");
    for (const c of ["installments", "mobile_money_accounts", "bank_accounts"]) if (cols[c]) await queryInterface.removeColumn("fin_school_settings", c);
  },
};
