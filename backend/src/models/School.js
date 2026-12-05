module.exports = (sequelize, DataTypes) => {
  return School = sequelize.define(
    "reg_schools",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      school_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      district: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      region:{
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      country:{
        type: DataTypes.STRING,
        allowNull: false
      },
      reg_number:{
        type: DataTypes.STRING,
        allowNull: false
      }, 
      school_levels: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      // DAY and/or BOARDING: the kinds of students the school takes
      residence_types: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: ["DAY"],
      },
      // false until the school's own admin finishes the setup wizard
      setup_completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      status:{
        // DEMO = trial/demo school (works like ACTIVE), INACTIVE = blocked from signing in
        type: DataTypes.ENUM("DEMO", "ACTIVE", "INACTIVE"),
        allowNull: false,
        defaultValue: "ACTIVE"
      },
      // time range of a DEMO school (first and last day it works)
      demo_start: { type: DataTypes.DATEONLY, allowNull: true },
      demo_end: { type: DataTypes.DATEONLY, allowNull: true }
    },
    {
      tableName: "reg_schools",
    },
  );
};
