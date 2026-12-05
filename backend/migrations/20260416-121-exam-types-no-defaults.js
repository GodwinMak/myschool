"use strict";
// Exam types are no longer built in: each school makes its own. Types that were created as
// built-ins become ordinary school types, so they can be renamed or removed like any other.
module.exports = {
  async up(q) {
    const have = (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName || t.name));
    if (!have.includes("res_exam_types")) return;
    await q.sequelize.query("UPDATE res_exam_types SET is_default = 0 WHERE is_default = 1");
  },
  async down() {},
};
