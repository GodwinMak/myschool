"use strict";

const { DataTypes } = require("sequelize");

// Schools can be DEMO, ACTIVE or INACTIVE (the platform owner changes it).
module.exports = {
  async up(queryInterface) {
    await queryInterface.changeColumn("reg_schools", "status", {
      type: DataTypes.ENUM("DEMO", "ACTIVE", "INACTIVE"),
      allowNull: false,
      defaultValue: "ACTIVE",
    });
  },

  async down(queryInterface) {
    // Demo schools become ACTIVE first, otherwise shrinking the ENUM would fail.
    await queryInterface.sequelize.query("UPDATE reg_schools SET status = 'ACTIVE' WHERE status = 'DEMO'");
    await queryInterface.changeColumn("reg_schools", "status", {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      allowNull: false,
      defaultValue: "ACTIVE",
    });
  },
};
