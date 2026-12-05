const dbConfig = require("../config/database");
const { Sequelize, DataTypes } = require("sequelize");

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  operatorsAliases: false,
  pool: {
    max: dbConfig.pool.max,
    min: dbConfig.pool.min,
    acquire: dbConfig.pool.acquire,
    idle: dbConfig.pool.idle,
  },
});

sequelize
  .authenticate()
  .then(() => {
    console.log("Connection has been established successfully.");
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.system_admin = require("./SystemAdmin.js")(sequelize, DataTypes);
db.user = require("./User.js")(sequelize, DataTypes);
db.admin = require("./Admin.js")(sequelize, DataTypes);
db.teacher = require("./Teacher.js")(sequelize, DataTypes);
db.teacher_role = require("./TeacherRole.js")(sequelize, DataTypes);
db.parent = require("./Parent.js")(sequelize, DataTypes);
db.student = require("./Student.js")(sequelize, DataTypes);
db.school = require("./School.js")(sequelize, DataTypes);
db.school_module = require("./SchoolModule.js")(sequelize, DataTypes);
db.class_level = require("./ClassLevel.js")(sequelize, DataTypes);
db.sub_class_level = require("./SubClassLevel.js")(sequelize, DataTypes);
db.class_level_fees = require("./ClassLevelFees.js")(sequelize, DataTypes);
db.school_grade_format = require("./SchoolGradeFormat.js")(sequelize, DataTypes);
db.student_fee_account = require("./StudentFeeAccount.js")(sequelize, DataTypes);
db.fee_payment = require("./FeePayment.js")(sequelize, DataTypes);
db.fin_school_setting = require("./FinSchoolSetting.js")(sequelize, DataTypes);
db.fin_fee_structure = require("./FinFeeStructure.js")(sequelize, DataTypes);
db.term = require("./Term.js")(sequelize, DataTypes);
db.school_term_setting = require("./SchoolTermSetting.js")(sequelize, DataTypes);
db.subject = require("./Subject.js")(sequelize, DataTypes);
db.subject_class_level = require("./SubjectClassLevel.js")(sequelize, DataTypes);
db.class_subject = require("./ClassSubject.js")(sequelize, DataTypes);
db.calendar_event = require("./CalendarEvent.js")(sequelize, DataTypes);
db.exam_type = require("./ExamType.js")(sequelize, DataTypes);
db.exam = require("./Exam.js")(sequelize, DataTypes);
db.exam_result = require("./ExamResult.js")(sequelize, DataTypes);
db.report_comment = require("./ReportComment.js")(sequelize, DataTypes);
{
  const chat = require("./Chat.js")(sequelize, DataTypes);
  db.chat_conversation = chat.conversation;
  db.chat_member = chat.member;
  db.chat_message = chat.message;
  db.chat_message_hide = chat.hide;
}
db.push_token = require("./PushToken.js")(sequelize, DataTypes);
db.announcement = require("./Announcement.js")(sequelize, DataTypes);
db.notification = require("./Notification.js")(sequelize, DataTypes);
db.announcement_recipient = require("./AnnouncementRecipient.js")(sequelize, DataTypes);
{
  const att = require("./Attendance.js")(sequelize, DataTypes);
  db.att_geo = att.geo;
  db.att_teacher_day = att.teacherDay;
  db.att_device = att.device;
  db.tt_slot = att.slot;
  db.att_student = att.student;
}
db.student_class_history = require("./StudentClassHistory.js")(sequelize, DataTypes);
db.token = require("./Token.js")(sequelize, DataTypes);
db.demo_request = require("./DemoRequest.js")(sequelize, DataTypes);

//associations

db.school.hasMany(db.user, { foreignKey: "school_id" });
db.user.belongsTo(db.school, { foreignKey: "school_id" });
db.school.hasMany(db.school_module, { foreignKey: "school_id" });
db.school_module.belongsTo(db.school, { foreignKey: "school_id" });
db.user.hasMany(db.admin, { foreignKey: "user_id" });
db.admin.belongsTo(db.user, { foreignKey: "user_id" });
db.user.hasMany(db.teacher, { foreignKey: "user_id" });
db.teacher.belongsTo(db.user, { foreignKey: "user_id" });
db.user.hasMany(db.parent, { foreignKey: "user_id" });
db.parent.belongsTo(db.user, { foreignKey: "user_id" });
db.user.hasMany(db.student, { foreignKey: "user_id" });
db.student.belongsTo(db.user, { foreignKey: "user_id" });
db.school.hasMany(db.class_level, { foreignKey: "school_id" });
db.class_level.belongsTo(db.school, { foreignKey: "school_id" });
db.class_level.hasMany(db.sub_class_level, { foreignKey: "class_level_id" });
db.sub_class_level.belongsTo(db.class_level, { foreignKey: "class_level_id" });
db.school.hasMany(db.term, { foreignKey: "school_id" });
db.term.belongsTo(db.school, { foreignKey: "school_id" });
db.school.hasOne(db.school_term_setting, { foreignKey: "school_id" });
db.school_term_setting.belongsTo(db.school, { foreignKey: "school_id" });
db.school.hasOne(db.fin_school_setting, { foreignKey: "school_id" });
db.fin_school_setting.belongsTo(db.school, { foreignKey: "school_id" });
db.school.hasMany(db.fin_fee_structure, { foreignKey: "school_id" });
db.fin_fee_structure.belongsTo(db.school, { foreignKey: "school_id" });
db.school.hasMany(db.school_grade_format, { foreignKey: "school_id" });
db.school_grade_format.belongsTo(db.school, { foreignKey: "school_id" });
db.class_level.hasMany(db.class_level_fees, {
  foreignKey: "class_level_id",
  onDelete: "CASCADE",
});
db.class_level_fees.belongsTo(db.class_level, {
  foreignKey: "class_level_id",
  onDelete: "CASCADE",
});
// finance
db.parent.hasMany(db.student, { foreignKey: "parent_id" });
db.student.belongsTo(db.parent, { foreignKey: "parent_id", as: "parent" });
db.student.hasOne(db.student_fee_account, { foreignKey: "student_id", as: "fee_account" });
db.student_fee_account.belongsTo(db.student, { foreignKey: "student_id", as: "student" });
db.class_level.hasMany(db.student_fee_account, { foreignKey: "class_level_id" });
db.student_fee_account.belongsTo(db.class_level, { foreignKey: "class_level_id", as: "class_level" });
db.student_fee_account.hasMany(db.fee_payment, { foreignKey: "student_fee_account_id", as: "payments" });
db.fee_payment.belongsTo(db.student_fee_account, { foreignKey: "student_fee_account_id", as: "account" });
// db.subject.hasMany(db.subject_class_level, { foreignKey: "id" });
// db.subject_class_level.belongsTo(db.subject, { foreignKey: "id" });
// db.class_level.hasMany(db.subject_class_level, { foreignKey: "id" });
// db.subject_class_level.belongsTo(db.class_level, { foreignKey: "id" });
// db.teacher.hasMany(db.subject_class_level, { foreignKey: "id" });
// db.subject_class_level.belongsTo(db.teacher, { foreignKey: "id" });
// db.student.hasMany(db.student_class_history, { foreignKey: "id" });
// db.student_class_history.belongsTo(db.student, { foreignKey: "id" });
db.class_level.hasMany(db.student_class_history, { foreignKey: "class_level_id" });
db.student_class_history.belongsTo(db.class_level, { foreignKey: "class_level_id" });
db.sub_class_level.hasOne(db.teacher_role, { foreignKey: "sub_class_level_id" });
db.teacher_role.belongsTo(db.sub_class_level, { foreignKey: "sub_class_level_id" });
db.teacher.hasMany(db.teacher_role, { foreignKey: "teacher_id" });
db.teacher_role.belongsTo(db.teacher, { foreignKey: "teacher_id" });
db.sub_class_level.hasMany(db.student_class_history, { foreignKey: "sub_class_level_id" });
db.student_class_history.belongsTo(db.sub_class_level, { foreignKey: "sub_class_level_id" });

// Schema is owned by sequelize-cli migrations. Running sync() on top of them lets the
// two drift apart, so it is opt-in (DB_SYNC=true) for throwaway local databases only.
if (process.env.DB_SYNC === "true") {
  db.sequelize
    .sync({ force: false })
    .then(() => console.log("sequelize.sync() done (DB_SYNC=true)"));
}

module.exports = db;
