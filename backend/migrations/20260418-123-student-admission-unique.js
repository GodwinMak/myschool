"use strict";
// An admission number identifies one student of a school. reg_students gets the school of the
// student (copied from the user) and (school_id, admission_no) becomes UNIQUE in the database,
// not only in code. Numbers that are already used twice in a school are made unique first by
// adding -2, -3... to the later students.
const { DataTypes } = require("sequelize");

module.exports = {
  async up(q) {
    const cols = await q.describeTable("reg_students");
    if (!cols.school_id) {
      await q.addColumn("reg_students", "school_id", { type: DataTypes.UUID, allowNull: true, references: { model: "reg_schools", key: "id" }, onDelete: "SET NULL" });
    }
    await q.sequelize.query("UPDATE reg_students SET school_id = (SELECT school_id FROM reg_users WHERE reg_users.id = reg_students.user_id) WHERE school_id IS NULL");

    const [rows] = await q.sequelize.query("SELECT id, school_id, admission_no FROM reg_students WHERE admission_no IS NOT NULL AND admission_no <> '' ORDER BY createdAt, id");
    const seen = new Set();
    for (const r of rows) {
      const key = `${r.school_id}|${String(r.admission_no).toLowerCase()}`;
      if (!seen.has(key)) { seen.add(key); continue; }
      let n = 2;
      let next;
      do next = `${String(r.admission_no).slice(0, 44)}-${n++}`; while (seen.has(`${r.school_id}|${next.toLowerCase()}`));
      seen.add(`${r.school_id}|${next.toLowerCase()}`);
      await q.sequelize.query("UPDATE reg_students SET admission_no = :a WHERE id = :id", { replacements: { a: next, id: r.id } });
    }
    // an empty admission number counts as none
    await q.sequelize.query("UPDATE reg_students SET admission_no = NULL WHERE admission_no = ''");

    const idx = await q.showIndex("reg_students");
    if (!idx.some((i) => i.name === "uq_student_school_admission")) {
      await q.addIndex("reg_students", ["school_id", "admission_no"], { unique: true, name: "uq_student_school_admission" });
    }
  },
  async down(q) {
    const idx = await q.showIndex("reg_students");
    if (idx.some((i) => i.name === "uq_student_school_admission")) await q.removeIndex("reg_students", "uq_student_school_admission");
    const cols = await q.describeTable("reg_students");
    if (cols.school_id) await q.removeColumn("reg_students", "school_id");
  },
};
