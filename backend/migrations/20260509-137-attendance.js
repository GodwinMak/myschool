"use strict";
const { DataTypes: T } = require("sequelize");

// School location, teacher on-site days, class timetable and student lesson attendance.
module.exports = {
  async up(q) {
    const have = (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    const id = { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true };
    const stamps = { createdAt: { type: T.DATE, allowNull: false }, updatedAt: { type: T.DATE, allowNull: false } };
    if (!have.includes("att_school_geo")) {
      await q.createTable("att_school_geo", { id, school_id: { type: T.UUID, allowNull: false, unique: true }, lat: { type: T.DOUBLE, allowNull: false }, lng: { type: T.DOUBLE, allowNull: false }, radius_m: { type: T.INTEGER, allowNull: false, defaultValue: 150 }, ...stamps });
    }
    if (!have.includes("att_teacher_days")) {
      await q.createTable("att_teacher_days", {
        id, school_id: { type: T.UUID, allowNull: false }, user_id: { type: T.UUID, allowNull: false }, day: { type: T.DATEONLY, allowNull: false },
        in_at: T.DATE, in_lat: T.DOUBLE, in_lng: T.DOUBLE, in_distance_m: T.INTEGER, out_at: T.DATE, out_lat: T.DOUBLE, out_lng: T.DOUBLE, out_distance_m: T.INTEGER, ...stamps,
      });
      await q.addIndex("att_teacher_days", ["user_id", "day"], { unique: true, name: "uq_att_teacher_day" });
      await q.addIndex("att_teacher_days", ["school_id", "day"], { name: "att_teacher_days_school_day" });
    }
    if (!have.includes("tt_slots")) {
      await q.createTable("tt_slots", {
        id, school_id: { type: T.UUID, allowNull: false }, class_level_id: { type: T.UUID, allowNull: false }, sub_class_level_id: { type: T.UUID, allowNull: true },
        weekday: { type: T.INTEGER, allowNull: false }, start_time: { type: T.STRING(5), allowNull: false }, end_time: { type: T.STRING(5), allowNull: false }, subject_id: { type: T.UUID, allowNull: false }, ...stamps,
      });
      await q.addIndex("tt_slots", ["school_id", "class_level_id", "weekday"], { name: "tt_slots_class_day" });
      await q.addIndex("tt_slots", ["school_id", "subject_id"], { name: "tt_slots_subject" });
    }
    if (!have.includes("att_students")) {
      await q.createTable("att_students", {
        id, school_id: { type: T.UUID, allowNull: false }, slot_id: { type: T.UUID, allowNull: false }, student_id: { type: T.UUID, allowNull: false }, day: { type: T.DATEONLY, allowNull: false },
        status: { type: T.ENUM("PRESENT", "ABSENT", "LATE", "EXCUSED"), allowNull: false }, note: { type: T.STRING(200), allowNull: true }, marked_by: { type: T.UUID, allowNull: false }, ...stamps,
      });
      await q.addIndex("att_students", ["slot_id", "student_id", "day"], { unique: true, name: "uq_att_student_lesson" });
      await q.addIndex("att_students", ["school_id", "student_id", "day"], { name: "att_students_student_day" });
    }
  },
  async down(q) {
    for (const t of ["att_students", "tt_slots", "att_teacher_days", "att_school_geo"]) await q.dropTable(t);
  },
};
