// Attendance: where the school is (geofence), when teachers were on site, the weekly class
// timetable, and which students were in which lesson.
module.exports = (sequelize, DataTypes) => ({
  geo: sequelize.define(
    "att_school_geo",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false, unique: true },
      lat: { type: DataTypes.DOUBLE, allowNull: false },
      lng: { type: DataTypes.DOUBLE, allowNull: false },
      radius_m: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 150 },
    },
    { tableName: "att_school_geo", timestamps: true }
  ),
  teacherDay: sequelize.define(
    "att_teacher_days",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      user_id: { type: DataTypes.UUID, allowNull: false },
      day: { type: DataTypes.DATEONLY, allowNull: false },
      in_at: { type: DataTypes.DATE, allowNull: true },
      in_lat: { type: DataTypes.DOUBLE, allowNull: true },
      in_lng: { type: DataTypes.DOUBLE, allowNull: true },
      in_distance_m: { type: DataTypes.INTEGER, allowNull: true },
      out_at: { type: DataTypes.DATE, allowNull: true },
      out_lat: { type: DataTypes.DOUBLE, allowNull: true },
      out_lng: { type: DataTypes.DOUBLE, allowNull: true },
      out_distance_m: { type: DataTypes.INTEGER, allowNull: true },
    },
    { tableName: "att_teacher_days", timestamps: true, indexes: [{ unique: true, fields: ["user_id", "day"], name: "uq_att_teacher_day" }, { fields: ["school_id", "day"] }] }
  ),
  device: sequelize.define(
    "att_devices",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      user_id: { type: DataTypes.UUID, allowNull: false, unique: true },
      device_id: { type: DataTypes.STRING(80), allowNull: false },
      device_name: { type: DataTypes.STRING(100), allowNull: true },
      platform: { type: DataTypes.STRING(20), allowNull: true },
    },
    { tableName: "att_devices", timestamps: true, indexes: [{ unique: true, fields: ["school_id", "device_id"], name: "uq_att_device_school" }] }
  ),
  slot: sequelize.define(
    "tt_slots",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      class_level_id: { type: DataTypes.UUID, allowNull: false },
      sub_class_level_id: { type: DataTypes.UUID, allowNull: true },
      weekday: { type: DataTypes.INTEGER, allowNull: false }, // 1 = Monday ... 7 = Sunday
      start_time: { type: DataTypes.STRING(5), allowNull: false }, // "08:00"
      end_time: { type: DataTypes.STRING(5), allowNull: false },
      subject_id: { type: DataTypes.UUID, allowNull: false },
    },
    { tableName: "tt_slots", timestamps: true, indexes: [{ fields: ["school_id", "class_level_id", "weekday"] }, { fields: ["school_id", "subject_id"] }] }
  ),
  student: sequelize.define(
    "att_students",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      slot_id: { type: DataTypes.UUID, allowNull: false },
      student_id: { type: DataTypes.UUID, allowNull: false },
      day: { type: DataTypes.DATEONLY, allowNull: false },
      status: { type: DataTypes.ENUM("PRESENT", "ABSENT", "LATE", "EXCUSED"), allowNull: false },
      note: { type: DataTypes.STRING(200), allowNull: true },
      marked_by: { type: DataTypes.UUID, allowNull: false },
    },
    { tableName: "att_students", timestamps: true, indexes: [{ unique: true, fields: ["slot_id", "student_id", "day"], name: "uq_att_student_lesson" }, { fields: ["school_id", "student_id", "day"] }] }
  ),
});
