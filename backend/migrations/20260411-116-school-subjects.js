"use strict";
// res_subjects used to be one global list (subject_code unique across ALL schools). Make it
// per school and per level, and record whether a subject comes from NECTA or is custom.
const { DataTypes } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    const T = "res_subjects";
    const cols = await queryInterface.describeTable(T);
    if (!cols.school_id) await queryInterface.addColumn(T, "school_id", { type: DataTypes.UUID, allowNull: true, references: { model: "reg_schools", key: "id" }, onDelete: "CASCADE" });
    if (!cols.school_level) await queryInterface.addColumn(T, "school_level", { type: DataTypes.STRING(10), allowNull: true });
    if (!cols.source) await queryInterface.addColumn(T, "source", { type: DataTypes.STRING(10), allowNull: false, defaultValue: "CUSTOM" });
    if (cols.subject_code && cols.subject_code.allowNull === false) await queryInterface.changeColumn(T, "subject_code", { type: DataTypes.STRING(20), allowNull: true });

    // the old global unique index on subject_code goes away
    for (const idx of await queryInterface.showIndex(T)) {
      const fields = (idx.fields || []).map((f) => f.attribute || f.name);
      if (idx.unique && !idx.primary && !String(idx.name).startsWith("sqlite_autoindex") && fields.length === 1 && fields[0] === "subject_code") await queryInterface.removeIndex(T, idx.name);
    }
    const have = (await queryInterface.showIndex(T)).map((i) => i.name);
    if (!have.includes("uq_subject_name_per_level")) await queryInterface.addIndex(T, ["school_id", "school_level", "subject_name"], { unique: true, name: "uq_subject_name_per_level" });
    if (!have.includes("uq_subject_code_per_level")) await queryInterface.addIndex(T, ["school_id", "school_level", "subject_code"], { unique: true, name: "uq_subject_code_per_level" });
  },

  async down(queryInterface) {
    const T = "res_subjects";
    const have = (await queryInterface.showIndex(T)).map((i) => i.name);
    for (const n of ["uq_subject_name_per_level", "uq_subject_code_per_level"]) if (have.includes(n)) await queryInterface.removeIndex(T, n);
    const cols = await queryInterface.describeTable(T);
    for (const c of ["source", "school_level", "school_id"]) if (cols[c]) await queryInterface.removeColumn(T, c);
  },
};
