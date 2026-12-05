"use strict";

const { DataTypes } = require("sequelize");

// Other fees are priced per school level; boarding fees per term; notes under the structure.
module.exports = {
  async up(queryInterface) {
    const c = await queryInterface.describeTable("fin_fee_structures");
    if (!c.boarding_fees) await queryInterface.addColumn("fin_fee_structures", "boarding_fees", { type: DataTypes.JSON, allowNull: true });
    if (!c.notes) await queryInterface.addColumn("fin_fee_structures", "notes", { type: DataTypes.TEXT, allowNull: true });
    // earlier drafts keyed other fees by class; they are priced per level now, so clear those drafts
    await queryInterface.sequelize.query("UPDATE fin_fee_structures SET other_fees = '[]'");
  },
  async down(queryInterface) {
    const c = await queryInterface.describeTable("fin_fee_structures");
    for (const k of ["boarding_fees", "notes"]) if (c[k]) await queryInterface.removeColumn("fin_fee_structures", k);
  },
};
