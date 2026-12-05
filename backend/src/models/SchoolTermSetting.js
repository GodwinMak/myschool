module.exports = (sequelize, DataTypes) => {
  return SchoolTermSetting = sequelize.define(
    "res_school_term_settings",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "reg_schools",
          key: "id",
        },
      },
      terms_per_year: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      payment_plan: {
        type: DataTypes.ENUM("ONE_TERM", "TWO_TERMS", "THREE_TERMS", "FOUR_TERMS"),
        allowNull: false,
      },
    },
    {
      tableName: "res_school_term_settings",
    },
  );
};
