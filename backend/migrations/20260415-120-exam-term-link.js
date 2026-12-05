"use strict";
// Makes sure res_exams is linked to a term (res_exams.term_id). Databases that ran migration 119
// before the link existed get the column added here, and exams already saved are attached to the
// term of their school whose dates contain the exam date.
const { DataTypes } = require("sequelize");

const tables = async (q) => (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName || t.name));

module.exports = {
  async up(q) {
    if (!(await tables(q)).includes("res_exams")) return;
    const cols = await q.describeTable("res_exams");
    if (!cols.term_id) {
      await q.addColumn("res_exams", "term_id", {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "res_terms", key: "id" },
        onDelete: "SET NULL",
      });
      await q.addIndex("res_exams", ["term_id"], { name: "ix_exam_term" });
    }
    const [exams] = await q.sequelize.query("SELECT id, school_id, exam_date FROM res_exams WHERE term_id IS NULL");
    if (!exams.length) return;
    const [terms] = await q.sequelize.query("SELECT id, school_id, start_date, end_date FROM res_terms");
    const day = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));
    for (const e of exams) {
      const t = terms.find((x) => x.school_id === e.school_id && day(x.start_date) <= day(e.exam_date) && day(e.exam_date) <= day(x.end_date));
      if (t) await q.sequelize.query("UPDATE res_exams SET term_id = :t WHERE id = :id", { replacements: { t: t.id, id: e.id } });
    }
  },
  async down(q) {
    if (!(await tables(q)).includes("res_exams")) return;
    const cols = await q.describeTable("res_exams");
    if (cols.term_id) {
      try { await q.removeIndex("res_exams", "ix_exam_term"); } catch (_) {}
      await q.removeColumn("res_exams", "term_id");
    }
  },
};
