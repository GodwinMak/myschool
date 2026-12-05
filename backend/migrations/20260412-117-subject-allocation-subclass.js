"use strict";
// Subject allocations can target one sub-class of a split class (NULL = the whole class).
const { DataTypes } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    const T = "res_subject_class_levels";
    const cols = await queryInterface.describeTable(T);
    if (!cols.sub_class_level_id) {
      await queryInterface.addColumn(T, "sub_class_level_id", { type: DataTypes.UUID, allowNull: true, references: { model: "reg_sub_class_levels", key: "id" }, onDelete: "CASCADE" });
    }
  },
  async down(queryInterface) {
    const T = "res_subject_class_levels";
    const cols = await queryInterface.describeTable(T);
    if (cols.sub_class_level_id) await queryInterface.removeColumn(T, "sub_class_level_id");
  },
};
