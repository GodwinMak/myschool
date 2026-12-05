// Delete every row in every table except the ones listed in KEEP.
// Works on whatever tables exist in the database (not just the ones with models),
// so nothing is missed. Schema and migration history are left untouched.
const KEEP = ["reg_system_admins", "SequelizeMeta"];
// With keepSchoolAdmins the schools and their ADMIN accounts stay too (every other user goes).
const KEEP_ADMINS = ["reg_schools"];

const tableName = (t) => (typeof t === "string" ? t : t.tableName || t.name);

async function listTables(db) {
  const all = await db.sequelize.getQueryInterface().showAllTables();
  return all.map(tableName).filter((t) => !t.startsWith("sqlite_"));
}

async function plan(db, { keepSchoolAdmins = false } = {}) {
  const tables = await listTables(db);
  const keep = keepSchoolAdmins ? [...KEEP, ...KEEP_ADMINS] : KEEP;
  const wipe = tables.filter((t) => !keep.includes(t));
  const rows = [];
  for (const t of wipe) {
    const where = keepSchoolAdmins && t === "reg_users" ? " WHERE role <> 'ADMIN'" : "";
    const [[r]] = await db.sequelize.query(`SELECT COUNT(*) AS n FROM \`${t}\`${where}`);
    rows.push({ table: t, rows: Number(r.n) });
  }
  let admins = 0;
  if (keepSchoolAdmins && tables.includes("reg_users")) admins = Number((await db.sequelize.query("SELECT COUNT(*) AS n FROM `reg_users` WHERE role = 'ADMIN'"))[0][0].n);
  const [[a]] = await db.sequelize.query("SELECT COUNT(*) AS n FROM `reg_system_admins` WHERE status = 1");
  return { rows, keep: keep.filter((k) => tables.includes(k)), activeSystemAdmins: Number(a.n), keepSchoolAdmins, schoolAdmins: admins };
}

async function wipe(db, opts = {}) {
  const p = await plan(db, opts);
  if (p.activeSystemAdmins < 1) {
    throw new Error("No active system admin exists. Refusing to wipe: you would be locked out. Run npm run admin:create first.");
  }
  const sq = db.sequelize;
  const dialect = sq.getDialect();
  const fk = dialect === "sqlite" ? ["PRAGMA foreign_keys = OFF", "PRAGMA foreign_keys = ON"] : ["SET FOREIGN_KEY_CHECKS = 0", "SET FOREIGN_KEY_CHECKS = 1"];
  // FK checks are per connection, so pin everything to one connection.
  await sq.transaction(async (t) => {
    // (MySQL TRUNCATE/DDL commits implicitly; the transaction only pins the connection.)
    await sq.query(fk[0], { transaction: t });
    try {
      for (const { table } of p.rows) {
        if (opts.keepSchoolAdmins && table === "reg_users") {
          await sq.query("DELETE FROM `reg_users` WHERE role <> 'ADMIN'", { transaction: t });
          continue;
        }
        await sq.query(dialect === "mysql" ? `TRUNCATE TABLE \`${table}\`` : `DELETE FROM \`${table}\``, { transaction: t });
      }
    } finally {
      await sq.query(fk[1], { transaction: t });
    }
  }).catch(async (e) => { throw e; });
  return p;
}

module.exports = { KEEP, plan, wipe };
