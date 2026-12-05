"use strict";

// admission_no used to be UNIQUE across the whole platform, so a second school could not use
// "2026/0001" if a first school already had it. It is now unique per school (checked in code).
module.exports = {
  async up(queryInterface) {
    const indexes = await queryInterface.showIndex("reg_students");
    const hit = indexes.filter(
      (i) => i.unique && !i.primary && (i.fields || []).length === 1 && i.fields[0].attribute === "admission_no"
    );
    for (const i of hit) await queryInterface.removeIndex("reg_students", i.name);
    // a plain index keeps look-ups by admission number fast
    const again = await queryInterface.showIndex("reg_students");
    if (!again.some((i) => (i.fields || []).some((f) => f.attribute === "admission_no"))) {
      await queryInterface.addIndex("reg_students", ["admission_no"], { name: "reg_students_admission_no_idx" });
    }
  },

  async down(queryInterface) {
    const again = await queryInterface.showIndex("reg_students");
    if (again.some((i) => i.name === "reg_students_admission_no_idx")) {
      await queryInterface.removeIndex("reg_students", "reg_students_admission_no_idx");
    }
    await queryInterface.addIndex("reg_students", ["admission_no"], { unique: true, name: "admission_no" });
  },
};
