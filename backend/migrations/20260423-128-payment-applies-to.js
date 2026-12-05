"use strict";

const { DataTypes } = require("sequelize");

// A payment can now say which fee item it was made for (an instalment, an other fee, a boarding item).
module.exports = {
  async up(queryInterface) {
    const t = await queryInterface.describeTable("fin_fee_payments");
    if (!t.applies_to) await queryInterface.addColumn("fin_fee_payments", "applies_to", { type: DataTypes.STRING(80), allowNull: true });
  },
  async down(queryInterface) {
    const t = await queryInterface.describeTable("fin_fee_payments");
    if (t.applies_to) await queryInterface.removeColumn("fin_fee_payments", "applies_to");
  },
};
