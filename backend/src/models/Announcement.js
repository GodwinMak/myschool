// A message from the school to parents and/or teachers.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    "announcements",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      author_id: { type: DataTypes.UUID, allowNull: false },
      author_name: { type: DataTypes.STRING(150), allowNull: true },
      author_role: { type: DataTypes.STRING(40), allowNull: true },
      title: { type: DataTypes.STRING(150), allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false },
      // PARENTS, TEACHERS, ALL, or SELECTED (chosen people, see announcement_recipients)
      audience: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "ALL" },
    },
    { tableName: "announcements", timestamps: true, indexes: [{ fields: ["school_id", "createdAt"], name: "ix_ann_school_created" }] }
  );
