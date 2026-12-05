module.exports = (sequelize, DataTypes) => {
  return Student = sequelize.define(
    "reg_students",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        references: {
          model: "reg_users",
          key: "id",
        },
      },
      // the school of the student (same as the user's); with admission_no it must be unique
      school_id: { type: DataTypes.UUID, allowNull: true, references: { model: "reg_schools", key: "id" } },
      parent_id: {
        type: DataTypes.UUID,
        references: {
          model: "reg_parents",
          key: "id",
        },
      },
      // unique per student inside a school (two schools may both have 2026/0001)
      admission_no: { type: DataTypes.STRING(50) },
      // DAY scholar or BOARDING (only a school that offers boarding has boarders)
      residence: { type: DataTypes.ENUM("DAY", "BOARDING"), allowNull: false, defaultValue: "DAY" },
      date_of_birth: { type: DataTypes.DATE, allowNull: false },
    },
    {
      tableName: "reg_students",
      indexes: [{ unique: true, fields: ["school_id", "admission_no"], name: "uq_student_school_admission" }],
      hooks: {
        // every way of making a student gets the school of its user
        beforeCreate: async (student, options) => {
          if (!student.school_id && student.user_id) {
            const u = await sequelize.models.reg_users.findByPk(student.user_id, { attributes: ["school_id"], transaction: options && options.transaction });
            if (u) student.school_id = u.school_id;
          }
        },
      },
    },
  );
};
