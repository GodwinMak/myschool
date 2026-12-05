module.exports = (sequelize, DataTypes) => {
  return ClassLevel = sequelize.define(
    "reg_class_levels",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "reg_schools", key: "id" },
      },
      prefix: { 
        type: DataTypes.ENUM("GRADE", "FORM"), 
        allowNull: false 
      },
      level_number: {type: DataTypes.INTEGER, allowNull: false},
    },
    {
      tableName: "reg_class_levels",
    },
  );
};
