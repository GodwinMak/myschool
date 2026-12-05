"use strict";
const { DataTypes: T } = require("sequelize");

// One registered phone per teacher: only that phone can sign them in or out.
module.exports = {
  async up(q) {
    const have = (await q.showAllTables()).map((t) => (typeof t === "string" ? t : t.tableName));
    if (have.includes("att_devices")) return;
    await q.createTable("att_devices", {
      id: { type: T.UUID, defaultValue: T.UUIDV4, primaryKey: true },
      school_id: { type: T.UUID, allowNull: false },
      user_id: { type: T.UUID, allowNull: false, unique: true },
      device_id: { type: T.STRING(80), allowNull: false },
      device_name: { type: T.STRING(100), allowNull: true },
      platform: { type: T.STRING(20), allowNull: true },
      createdAt: { type: T.DATE, allowNull: false },
      updatedAt: { type: T.DATE, allowNull: false },
    });
    await q.addIndex("att_devices", ["school_id", "device_id"], { unique: true, name: "uq_att_device_school" });
  },
  async down(q) { await q.dropTable("att_devices"); },
};
