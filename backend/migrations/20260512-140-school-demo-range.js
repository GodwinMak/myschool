"use strict";
const { DataTypes } = require("sequelize");

// A demo school has a time range: it works from demo_start to demo_end (both days included).
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("reg_schools");
    if (!cols.demo_start) await queryInterface.addColumn("reg_schools", "demo_start", { type: DataTypes.DATEONLY, allowNull: true });
    if (!cols.demo_end) await queryInterface.addColumn("reg_schools", "demo_end", { type: DataTypes.DATEONLY, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn("reg_schools", "demo_end");
    await queryInterface.removeColumn("reg_schools", "demo_start");
  },
};
