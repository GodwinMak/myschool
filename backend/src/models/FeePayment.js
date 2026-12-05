module.exports = (sequelize, DataTypes) => {
  return FeePayment = sequelize.define(
    "fin_fee_payments",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      student_fee_account_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "fin_student_fee_accounts", key: "id" },
      },
      amount_paid: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      payment_method: {
        type: DataTypes.ENUM("CASH", "MOBILE_MONEY", "BANK"),
        allowNull: false,
      },
      // where the money went: the mobile money operator or the bank paid into
      channel: { type: DataTypes.STRING(120), allowNull: true },
      // the charge this payment was made for (a charge key such as "i:0"); empty = applied in order
      applies_to: { type: DataTypes.STRING(80), allowNull: true },
      reference_no: { type: DataTypes.STRING(100), allowNull: true },
      payment_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
      tableName: "fin_fee_payments",
      timestamps: false, // the table has no createdAt / updatedAt
    },
  );
};
