// Who an announcement addressed to chosen people (audience SELECTED) was sent to.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "announcement_recipients",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      announcement_id: { type: DataTypes.UUID, allowNull: false },
      user_id: { type: DataTypes.UUID, allowNull: false },
    },
    {
      tableName: "announcement_recipients",
      timestamps: true,
      indexes: [{ unique: true, fields: ["announcement_id", "user_id"], name: "uq_annrec_ann_user" }, { fields: ["user_id"], name: "ix_annrec_user" }],
    }
  );
