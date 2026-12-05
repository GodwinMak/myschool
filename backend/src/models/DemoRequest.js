module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "crm_demo_requests",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      school_name: { type: DataTypes.STRING(160), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: false },
      phone: { type: DataTypes.STRING(32), allowNull: false },
      region: { type: DataTypes.STRING(80), allowNull: true },
      role: { type: DataTypes.STRING(80), allowNull: true },
      student_count: { type: DataTypes.STRING(32), allowNull: true },
      message: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM("NEW", "CONTACTED", "DEMO_DONE", "CLOSED"),
        allowNull: false,
        defaultValue: "NEW",
      },
      school_id: { type: DataTypes.UUID, allowNull: true }, // set when a school is created from this request
      ip: { type: DataTypes.STRING(64), allowNull: true },
    },
    { tableName: "crm_demo_requests" }
  );
};
