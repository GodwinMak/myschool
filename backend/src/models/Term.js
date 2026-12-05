module.exports = (sequelize, DataTypes) => {
  return Term = sequelize.define(
    "res_terms",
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
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      term_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      year: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      start_date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      end_date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      school_level: {
        type: DataTypes.ENUM("PRIMARY", "O-Level", "A-Level"),
        allowNull: false,
      },
    },
    {
      tableName: "res_terms",
    },
  );
};
