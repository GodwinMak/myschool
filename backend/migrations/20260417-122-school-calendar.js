"use strict";
// School calendar (events table like a printed school calendar) and the link from an exam to the
// calendar event it belongs to (res_exams.event_id).
const { DataTypes } = require("sequelize");

const tables = async (q) => (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName || t.name));

module.exports = {
  async up(q) {
    const have = await tables(q);
    if (!have.includes("cal_events")) {
      await q.createTable("cal_events", {
        id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
        school_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_schools", key: "id" }, onDelete: "CASCADE" },
        title: { type: DataTypes.STRING(150), allowNull: false },
        start_date: { type: DataTypes.DATEONLY, allowNull: false },
        end_date: { type: DataTypes.DATEONLY, allowNull: false },
        kind: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "EVENT" }, // EVENT | HOLIDAY | EXAM
        exam_type_id: { type: DataTypes.UUID, allowNull: true, references: { model: "res_exam_types", key: "id" }, onDelete: "SET NULL" },
        participants: { type: DataTypes.STRING(200), allowNull: true },
        activity: { type: DataTypes.STRING(300), allowNull: true },
        venue: { type: DataTypes.STRING(150), allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      });
      await q.addIndex("cal_events", ["school_id", "start_date"], { name: "ix_cal_school_start" });
    }
    if (have.includes("res_exams")) {
      const cols = await q.describeTable("res_exams");
      if (!cols.event_id) {
        await q.addColumn("res_exams", "event_id", { type: DataTypes.UUID, allowNull: true, references: { model: "cal_events", key: "id" }, onDelete: "SET NULL" });
      }
    }
  },
  async down(q) {
    const have = await tables(q);
    if (have.includes("res_exams")) {
      const cols = await q.describeTable("res_exams");
      if (cols.event_id) await q.removeColumn("res_exams", "event_id");
    }
    if (have.includes("cal_events")) await q.dropTable("cal_events");
  },
};
