const { Op } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  return SchoolGradeFormat = sequelize.define(
    "res_school_grade_formats",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      school_id: {
        type: DataTypes.UUID,
        references: { model: "reg_schools", key: "id" },
      },
      school_level: {
        type: DataTypes.ENUM("PRIMARY", "O-Level", "A-Level"),
        allowNull: false,
      },
      start_value: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      end_value: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      grade: {
        // Free label so custom scales (A+, B+, ...) and NECTA's (E, S) both fit.
        type: DataTypes.STRING(5),
        allowNull: false,
      },
      // Points per grade (NECTA divisions are computed from these). Null on custom scales.
      points: {
        type: DataTypes.DECIMAL(3, 1),
        allowNull: true,
      },
    },
    {
      tableName: "res_school_grade_formats",
      validate: {
        async noOverlap() {
          if (this.start_value > this.end_value) {
            throw new Error("start_value must be less than or equal to end_value");
          }

          const existing = await sequelize.models.res_school_grade_formats.findOne({
            where: {
              school_id: this.school_id,
              school_level: this.school_level,
              id: { [Op.ne]: this.id },
              [Op.and]: [
                { start_value: { [Op.lte]: this.end_value } },
                { end_value: { [Op.gte]: this.start_value } },
              ],
            },
          });

          if (existing) {
            throw new Error(
              "Grade range overlaps existing range for this school level",
            );
          }
        },
      },
    },
  );
};
