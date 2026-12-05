"use strict";

const { DataTypes } = require("sequelize");

// A student's fee account is now per academic year (what they owe comes from that year's fee structure),
// remembers the optional items they take (transport, boarding) and each payment says where it was paid.
module.exports = {
  async up(queryInterface) {
    const a = await queryInterface.describeTable("fin_student_fee_accounts");
    if (!a.academic_year) await queryInterface.addColumn("fin_student_fee_accounts", "academic_year", { type: DataTypes.INTEGER, allowNull: true });
    if (!a.optional_items) await queryInterface.addColumn("fin_student_fee_accounts", "optional_items", { type: DataTypes.JSON, allowNull: true });
    // the year an old account belongs to: from its creation time when the table has one
    const stamp = ["createdAt", "created_at"].find((c) => a[c]);
    const [rows] = await queryInterface.sequelize.query(`SELECT id${stamp ? `, \`${stamp}\` AS made` : ""} FROM fin_student_fee_accounts WHERE academic_year IS NULL`);
    for (const r of rows) {
      const y = (r.made && new Date(r.made).getFullYear()) || new Date().getFullYear();
      await queryInterface.sequelize.query("UPDATE fin_student_fee_accounts SET academic_year = :y WHERE id = :id", { replacements: { y, id: r.id } });
    }
    const idx = await queryInterface.showIndex("fin_student_fee_accounts");
    if (!idx.some((i) => i.name === "uq_fee_account_student_year")) {
      await queryInterface.addIndex("fin_student_fee_accounts", ["student_id", "academic_year"], { unique: true, name: "uq_fee_account_student_year" });
    }
    const p = await queryInterface.describeTable("fin_fee_payments");
    if (!p.channel) await queryInterface.addColumn("fin_fee_payments", "channel", { type: DataTypes.STRING(120), allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("fin_student_fee_accounts", "uq_fee_account_student_year");
    for (const c of ["academic_year", "optional_items"]) await queryInterface.removeColumn("fin_student_fee_accounts", c);
    await queryInterface.removeColumn("fin_fee_payments", "channel");
  },
};
