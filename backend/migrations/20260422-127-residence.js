"use strict";

const { DataTypes } = require("sequelize");

// Does the school take day scholars, boarders or both, and which one is each student.
module.exports = {
  async up(queryInterface) {
    const s = await queryInterface.describeTable("reg_schools");
    if (!s.residence_types) {
      await queryInterface.addColumn("reg_schools", "residence_types", { type: DataTypes.JSON, allowNull: true });
      await queryInterface.sequelize.query(`UPDATE reg_schools SET residence_types = '["DAY"]'`);
    }
    const t = await queryInterface.describeTable("reg_students");
    if (!t.residence) {
      await queryInterface.addColumn("reg_students", "residence", { type: DataTypes.ENUM("DAY", "BOARDING"), allowNull: false, defaultValue: "DAY" });
    }
  },
  async down(queryInterface) {
    const s = await queryInterface.describeTable("reg_schools");
    if (s.residence_types) await queryInterface.removeColumn("reg_schools", "residence_types");
    const t = await queryInterface.describeTable("reg_students");
    if (t.residence) await queryInterface.removeColumn("reg_students", "residence");
  },
};
