// One line of the school calendar: a dated event (or a range of days) with who takes part, what
// happens and where. kind EXAM events can be picked when exams are created.
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "cal_events",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_schools", key: "id" } },
      title: { type: DataTypes.STRING(150), allowNull: false },
      start_date: { type: DataTypes.DATEONLY, allowNull: false },
      end_date: { type: DataTypes.DATEONLY, allowNull: false },
      kind: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "EVENT" },
      exam_type_id: { type: DataTypes.UUID, allowNull: true, references: { model: "res_exam_types", key: "id" } },
      participants: { type: DataTypes.STRING(200), allowNull: true },
      activity: { type: DataTypes.STRING(300), allowNull: true },
      venue: { type: DataTypes.STRING(150), allowNull: true },
    },
    { tableName: "cal_events", indexes: [{ fields: ["school_id", "start_date"], name: "ix_cal_school_start" }] },
  );
};
