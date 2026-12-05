module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "reg_school_modules",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "reg_schools",
          key: "id"
        }
      },
      module_key: {
        type: DataTypes.STRING(50),
        allowNull: false
      },
      is_enabled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      }
    },
    {
      tableName: "reg_school_modules",
      indexes: [
        {
          unique: true,
          fields: ["school_id", "module_key"]
        }
      ]
    }
  );
};
