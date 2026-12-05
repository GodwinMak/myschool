// Per-school finance rules set by the school admin (Settings > Financial configuration).
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "fin_school_settings",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: { model: "reg_schools", key: "id" },
        onDelete: "CASCADE",
      },
      // subset of MOBILE_MONEY | BANK (cash is not accepted)
      accepted_methods: { type: DataTypes.JSON, allowNull: false, defaultValue: ["BANK", "MOBILE_MONEY"] },
      // number of instalments the school-fee is split into (typed by the admin)
      installments: { type: DataTypes.INTEGER, allowNull: true },
      // where parents pay: [{ operator, number, account_name }] and [{ bank, account_no, account_name, purpose }]
      mobile_money_accounts: { type: DataTypes.JSON, allowNull: true },
      bank_accounts: { type: DataTypes.JSON, allowNull: true },
      // false = every payment must clear the whole remaining balance
      allow_partial_payments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: "fin_school_settings" }
  );
};
