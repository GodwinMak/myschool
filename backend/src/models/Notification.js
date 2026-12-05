// One item in a person's notification list (an announcement or an event reminder).
// dedupe_key keeps a reminder from being created twice for the same person.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "notifications",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      user_id: { type: DataTypes.UUID, allowNull: false },
      school_id: { type: DataTypes.UUID, allowNull: true },
      type: { type: DataTypes.STRING(20), allowNull: false },
      title: { type: DataTypes.STRING(200), allowNull: false },
      body: { type: DataTypes.STRING(500), allowNull: true },
      ref_id: { type: DataTypes.UUID, allowNull: true },
      dedupe_key: { type: DataTypes.STRING(120), allowNull: true },
      read_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: "notifications",
      timestamps: true,
      indexes: [
        { fields: ["user_id", "createdAt"], name: "ix_notif_user_created" },
        { unique: true, fields: ["user_id", "dedupe_key"], name: "uq_notif_user_key" },
      ],
    }
  );
