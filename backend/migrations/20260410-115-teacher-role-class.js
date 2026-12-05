"use strict";

const { DataTypes } = require("sequelize");

// A class teacher can now be assigned to a whole class (no sub-classes) as well as to one
// sub-class, so a role needs its own class_level_id.
module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable("reg_teacher_roles");
    if (!cols.class_level_id) {
      await queryInterface.addColumn("reg_teacher_roles", "class_level_id", {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "reg_class_levels", key: "id" },
        onDelete: "SET NULL",
      });
    }
    // roles that already point at a sub-class get that sub-class's class
    await queryInterface.sequelize.query(
      "UPDATE reg_teacher_roles SET class_level_id = (SELECT s.class_level_id FROM reg_sub_class_levels s WHERE s.id = reg_teacher_roles.sub_class_level_id) WHERE sub_class_level_id IS NOT NULL AND class_level_id IS NULL"
    );
  },

  async down(queryInterface) {
    const cols = await queryInterface.describeTable("reg_teacher_roles");
    if (cols.class_level_id) await queryInterface.removeColumn("reg_teacher_roles", "class_level_id");
  },
};
