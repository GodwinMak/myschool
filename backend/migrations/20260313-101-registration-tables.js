"use strict";

const { DataTypes, literal } = require("sequelize");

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
    await createTableIfMissing(queryInterface, "reg_schools", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_name: { type: DataTypes.STRING(150), allowNull: false },
      district: { type: DataTypes.STRING(150), allowNull: false },
      region: { type: DataTypes.STRING(150), allowNull: false },
      country: { type: DataTypes.STRING, allowNull: false },
      reg_number: { type: DataTypes.STRING, allowNull: false },
      school_levels: { type: DataTypes.JSON, allowNull: false, defaultValue: literal("'[]'") }
    });

    await createTableIfMissing(queryInterface, "reg_users", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      username: { type: DataTypes.STRING, allowNull: false, unique: true },
      email: { type: DataTypes.STRING, allowNull: true, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING(20), allowNull: true },
      first_name: { type: DataTypes.STRING(50), allowNull: false },
      middle_name: { type: DataTypes.STRING(50), allowNull: true },
      last_name: { type: DataTypes.STRING(50), allowNull: false },
      role: { type: DataTypes.ENUM("ADMIN", "TEACHER", "PARENT", "STUDENT"), allowNull: false },
      gender: { type: DataTypes.ENUM("MALE", "FEMALE"), allowNull: false },
      school_id: {
        type: DataTypes.UUID,
        references: { model: "reg_schools", key: "id" }
      },
      status: { type: DataTypes.BOOLEAN, defaultValue: false }
    });

    await createTableIfMissing(queryInterface, "reg_admins", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, references: { model: "reg_users", key: "id" } }
    });

    await createTableIfMissing(queryInterface, "reg_teachers", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, references: { model: "reg_users", key: "id" } }
    });

    await createTableIfMissing(queryInterface, "reg_parents", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, references: { model: "reg_users", key: "id" } }
    });

    await createTableIfMissing(queryInterface, "reg_students", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, references: { model: "reg_users", key: "id" } },
      parent_id: { type: DataTypes.UUID, references: { model: "reg_parents", key: "id" } },
      admission_no: { type: DataTypes.STRING(50), unique: true },
      date_of_birth: { type: DataTypes.DATE, allowNull: false }
    });

    await createTableIfMissing(queryInterface, "reg_class_levels", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        references: { model: "reg_schools", key: "id" }
      },
      prefix: { type: DataTypes.ENUM("GRADE", "FORM"), allowNull: false },
      level_number: { type: DataTypes.INTEGER, allowNull: false },
      sufix: { type: DataTypes.STRING, allowNull: false }
    });

    await createTableIfMissing(queryInterface, "reg_teacher_roles", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      teacher_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_teachers", key: "id" }
      },
      class_level_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "reg_class_levels", key: "id" }
      },
      role: {
        type: DataTypes.ENUM("HEAD_TEACHER", "ACADEMIC", "DISCIPLINE", "CLASS_TEACHER", "NORMAL"),
        allowNull: false,
        defaultValue: "NORMAL"
      }
    });

    await createTableIfMissing(queryInterface, "reg_student_class_historys", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      student_id: { type: DataTypes.UUID, references: { model: "reg_students", key: "id" } },
      class_level_id: { type: DataTypes.UUID, references: { model: "reg_class_levels", key: "id" } },
      academic_year: { type: DataTypes.INTEGER },
      status: { type: DataTypes.ENUM("CURRENT", "COMPLETED"), defaultValue: "CURRENT" }
    });

    await createTableIfMissing(queryInterface, "reg_system_admins", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      username: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false },
      password: { type: DataTypes.STRING, allowNull: false },
      role: { type: DataTypes.STRING, allowNull: false, defaultValue: "SYSTEM ADMIN" }
    });

    await createTableIfMissing(queryInterface, "reg_tokens", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, allowNull: false },
      token: { type: DataTypes.STRING, allowNull: false }
    });

    await createTableIfMissing(queryInterface, "reg_school_modules", {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_schools", key: "id" }
      },
      module_key: { type: DataTypes.STRING(50), allowNull: false },
      is_enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
    });

    const hasModuleIndex = await tableExists(queryInterface, "reg_school_modules");
    if (hasModuleIndex) {
      await queryInterface.addIndex("reg_school_modules", ["school_id", "module_key"], {
        unique: true,
        name: "reg_school_modules_school_module_unique"
      });
    }
  },

  async down(queryInterface) {
    const tables = [
      "reg_school_modules",
      "reg_tokens",
      "reg_system_admins",
      "reg_student_class_historys",
      "reg_teacher_roles",
      "reg_class_levels",
      "reg_students",
      "reg_parents",
      "reg_teachers",
      "reg_admins",
      "reg_users",
      "reg_schools"
    ];

    for (const tableName of tables) {
      if (await tableExists(queryInterface, tableName)) {
        await queryInterface.dropTable(tableName);
      }
    }
  }
};
