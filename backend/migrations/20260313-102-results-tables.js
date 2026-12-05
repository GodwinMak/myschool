"use strict";

const { DataTypes } = require("sequelize");

const tableExists = async (queryInterface, tableName) => {
  const tables = await queryInterface.showAllTables();
  return tables.map((table) => (typeof table === "string" ? table : table.tableName || table.name))
    .includes(tableName);
};

const createTableIfMissing = async (queryInterface, tableName, schema) => {
  if (await tableExists(queryInterface, tableName)) return;
  await queryInterface.createTable(tableName, schema);
};

module.exports = {
  async up(queryInterface) {
    await createTableIfMissing(queryInterface, "res_school_term_settings", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_schools", key: "id" }
      },
      terms_per_year: { type: DataTypes.INTEGER, allowNull: false },
      payment_plan: {
        type: DataTypes.ENUM("ONE_TERM", "TWO_TERMS", "THREE_TERMS", "FOUR_TERMS"),
        allowNull: false
      }
    });

    await createTableIfMissing(queryInterface, "res_terms", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_schools", key: "id" }
      },
      name: { type: DataTypes.STRING(50), allowNull: false },
      term_order: { type: DataTypes.INTEGER, allowNull: false },
      year: { type: DataTypes.INTEGER, allowNull: false },
      start_date: { type: DataTypes.DATE, allowNull: false },
      end_date: { type: DataTypes.DATE, allowNull: false }
    });

    await createTableIfMissing(queryInterface, "res_subjects", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      subject_name: { type: DataTypes.STRING(100), allowNull: false },
      subject_code: { type: DataTypes.STRING(20), allowNull: false, unique: true }
    });

    await createTableIfMissing(queryInterface, "res_exams", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      exam_name: { type: DataTypes.ENUM("Monthly Exam", "Midterm", "Termly Exam", "Annualy Exam") },
      exam_start_date_time: { type: DataTypes.DATE, allowNull: false },
      exam_end_date_time: { type: DataTypes.DATE, allowNull: false },
      exam_year: { type: DataTypes.INTEGER, allowNull: false },
      subject_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "res_subjects", key: "id" }
      }
    });

    await createTableIfMissing(queryInterface, "res_subject_class_levels", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      subject_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "res_subjects", key: "id" }
      },
      class_level_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_class_levels", key: "id" }
      },
      teacher_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_teachers", key: "id" }
      }
    });

    await createTableIfMissing(queryInterface, "res_subject_grades", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      subject_id: { type: DataTypes.UUID, references: { model: "res_subjects", key: "id" } },
      student_id: { type: DataTypes.UUID, references: { model: "reg_students", key: "id" } },
      exam_id: { type: DataTypes.UUID, references: { model: "res_exams", key: "id" } },
      marks: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
      grade: { type: DataTypes.STRING(5), allowNull: false }
    });

    await createTableIfMissing(queryInterface, "res_school_grade_formats", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, references: { model: "reg_schools", key: "id" } },
      school_level: { type: DataTypes.ENUM("PRIMARY", "O-Level", "A-Level"), allowNull: false },
      start_value: { type: DataTypes.INTEGER, allowNull: false },
      end_value: { type: DataTypes.INTEGER, allowNull: false },
      grade: { type: DataTypes.ENUM("A+", "A", "B+", "B", "C", "D", "F"), allowNull: false }
    });
  },

  async down(queryInterface) {
    const tables = [
      "res_school_grade_formats",
      "res_subject_grades",
      "res_subject_class_levels",
      "res_exams",
      "res_subjects",
      "res_terms",
      "res_school_term_settings"
    ];

    for (const tableName of tables) {
      if (await tableExists(queryInterface, tableName)) {
        await queryInterface.dropTable(tableName);
      }
    }
  }
};
