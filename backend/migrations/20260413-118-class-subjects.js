"use strict";
// Which subjects each class (or sub-class) takes. Existing teacher allocations are turned into
// matching class subjects so nothing that was set up before disappears.
const { DataTypes } = require("sequelize");
const crypto = require("crypto");

const tables = async (q) => (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName || t.name));

module.exports = {
  async up(queryInterface) {
    if (!(await tables(queryInterface)).includes("res_class_subjects")) {
      await queryInterface.createTable("res_class_subjects", {
        id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
        subject_id: { type: DataTypes.UUID, allowNull: false, references: { model: "res_subjects", key: "id" }, onDelete: "CASCADE" },
        class_level_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_class_levels", key: "id" }, onDelete: "CASCADE" },
        sub_class_level_id: { type: DataTypes.UUID, allowNull: true, references: { model: "reg_sub_class_levels", key: "id" }, onDelete: "CASCADE" },
      });
      await queryInterface.addIndex("res_class_subjects", ["subject_id", "class_level_id", "sub_class_level_id"], { unique: true, name: "uq_class_subject" });
    }
    // backfill from teacher allocations that already exist
    const [rows] = await queryInterface.sequelize.query("SELECT DISTINCT subject_id, class_level_id, sub_class_level_id FROM res_subject_class_levels");
    const have = new Set((await queryInterface.sequelize.query("SELECT subject_id, class_level_id, sub_class_level_id FROM res_class_subjects"))[0].map((r) => `${r.subject_id}|${r.class_level_id}|${r.sub_class_level_id || ""}`));
    const fresh = rows.filter((r) => !have.has(`${r.subject_id}|${r.class_level_id}|${r.sub_class_level_id || ""}`));
    if (fresh.length) await queryInterface.bulkInsert("res_class_subjects", fresh.map((r) => ({ id: crypto.randomUUID(), subject_id: r.subject_id, class_level_id: r.class_level_id, sub_class_level_id: r.sub_class_level_id || null })));
  },
  async down(queryInterface) {
    if ((await tables(queryInterface)).includes("res_class_subjects")) await queryInterface.dropTable("res_class_subjects");
  },
};
