"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // The table may already have this column (it was created earlier by sequelize.sync()
    // from the model), so only add it when it is really missing.
    const columns = await queryInterface.describeTable("reg_system_admins");
    if (columns.status) return;
    await queryInterface.addColumn("reg_system_admins", "status", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true
    });
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable("reg_system_admins");
    if (columns.status) {
      await queryInterface.removeColumn("reg_system_admins", "status");
    }
  }
};
