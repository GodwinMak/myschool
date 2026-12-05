// One exam = one subject, for one class (not split) or one sub-class of a split class.
// Creating "for every sub-class" simply creates one row per sub-class.
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "res_exams",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_schools", key: "id" } },
      exam_type_id: { type: DataTypes.UUID, allowNull: false, references: { model: "res_exam_types", key: "id" } },
      term_id: { type: DataTypes.UUID, allowNull: true, references: { model: "res_terms", key: "id" } },
      event_id: { type: DataTypes.UUID, allowNull: true, references: { model: "cal_events", key: "id" } },
      exam_year: { type: DataTypes.INTEGER, allowNull: false },
      subject_id: { type: DataTypes.UUID, allowNull: false, references: { model: "res_subjects", key: "id" } },
      class_level_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_class_levels", key: "id" } },
      sub_class_level_id: { type: DataTypes.UUID, allowNull: true, references: { model: "reg_sub_class_levels", key: "id" } },
      exam_date: { type: DataTypes.DATEONLY, allowNull: false },
      max_marks: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 100 },
    },
    { tableName: "res_exams" },
  );
};
