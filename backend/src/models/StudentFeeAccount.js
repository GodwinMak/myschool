module.exports = (sequelize, DataTypes) => {
  return StudentFeeAccount = sequelize.define(
    "fin_student_fee_accounts",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      student_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_students", key: "id" },
      },
      class_level_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_class_levels", key: "id" },
      },
      academic_year: { type: DataTypes.INTEGER, allowNull: false },
      // optional items this student takes: { other_fee_ids: [], boarding_fee_ids: [] }
      optional_items: { type: DataTypes.JSON, allowNull: true },
      total_amount: { type: DataTypes.DECIMAL(10, 2) },
      paid_amount: { type: DataTypes.DECIMAL(10, 2) },
      balance: { type: DataTypes.DECIMAL(10, 2) },
    },
    {
      tableName: "fin_student_fee_accounts",
      timestamps: false, // the table has no createdAt / updatedAt
      indexes: [{ unique: true, fields: ["student_id", "academic_year"], name: "uq_fee_account_student_year" }],
    },
  );
};
