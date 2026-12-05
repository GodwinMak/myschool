"use strict";

const { DataTypes } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    // ENUM('A+','A','B+','B','C','D','F') cannot hold NECTA's E and S; make it a string.
    await queryInterface.changeColumn("res_school_grade_formats", "grade", {
      type: DataTypes.STRING(5),
      allowNull: false,
    });
    const columns = await queryInterface.describeTable("res_school_grade_formats");
    if (!columns.points) {
      await queryInterface.addColumn("res_school_grade_formats", "points", {
        type: DataTypes.DECIMAL(3, 1),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable("res_school_grade_formats");
    if (columns.points) await queryInterface.removeColumn("res_school_grade_formats", "points");
    // The grade column is left as STRING on purpose: shrinking it back to the old ENUM
    // would fail as soon as a NECTA grade (E/S) exists.
  },
};
