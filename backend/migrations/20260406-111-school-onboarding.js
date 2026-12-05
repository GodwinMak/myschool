"use strict";

const { DataTypes } = require("sequelize");

// Platform owner creates a school (name only) + its admin with a temporary password;
// the admin then sets the school up. Needs:
//   reg_users.must_change_password   temp password must be replaced at first login
//   reg_users.gender                 optional (the admin fills their profile later)
//   reg_schools.setup_completed      false until the admin finishes the wizard (existing schools: true)
//   crm_demo_requests.school_id      which school was created from a demo request
module.exports = {
  async up(queryInterface) {
    const has = async (table, col) => !!(await queryInterface.describeTable(table))[col];

    if (!(await has("reg_users", "must_change_password"))) {
      await queryInterface.addColumn("reg_users", "must_change_password", {
        type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false,
      });
    }
    await queryInterface.changeColumn("reg_users", "gender", {
      type: DataTypes.ENUM("MALE", "FEMALE"), allowNull: true,
    });
    if (!(await has("reg_schools", "setup_completed"))) {
      await queryInterface.addColumn("reg_schools", "setup_completed", {
        type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true,
      });
    }
    if (!(await has("crm_demo_requests", "school_id"))) {
      await queryInterface.addColumn("crm_demo_requests", "school_id", {
        type: DataTypes.UUID, allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const has = async (table, col) => !!(await queryInterface.describeTable(table))[col];
    if (await has("crm_demo_requests", "school_id")) await queryInterface.removeColumn("crm_demo_requests", "school_id");
    if (await has("reg_schools", "setup_completed")) await queryInterface.removeColumn("reg_schools", "setup_completed");
    if (await has("reg_users", "must_change_password")) await queryInterface.removeColumn("reg_users", "must_change_password");
    // gender stays nullable on purpose: re-tightening would fail once an admin without one exists.
  },
};
