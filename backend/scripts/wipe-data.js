#!/usr/bin/env node
// Delete ALL data except system admins (and the migration history).
//
//   npm run data:wipe                  -> dry run: shows what would be deleted, changes nothing
//   npm run data:wipe -- --execute     -> asks you to type the database name, then deletes
//   add --keep-school-admins           -> also keep the schools and their ADMIN accounts
//                                         (everything else, teachers, students, classes, exams... goes)
//
// Keeps: reg_system_admins, SequelizeMeta. Tables/columns stay; only rows are removed.
// BACK UP FIRST:  mysqldump -u USER -p DBNAME > backup.sql
require("dotenv").config();
const readline = require("readline");
const execute = process.argv.includes("--execute");
const keepSchoolAdmins = process.argv.includes("--keep-school-admins");

const ask = (q) =>
  new Promise((res) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(q, (a) => { rl.close(); res(a.trim()); });
  });

(async () => {
  const db = require("../src/models");
  const { plan, wipe } = require("../src/utils/wipeData");
  try {
    const dbName = db.sequelize.config.database;
    const p = await plan(db, { keepSchoolAdmins });
    const total = p.rows.reduce((s, r) => s + r.rows, 0);
    console.log(`Database: ${dbName}`);
    console.log(`Keeping : ${p.keep.join(", ")}  (active system admins: ${p.activeSystemAdmins})`);
    if (keepSchoolAdmins) console.log(`Also keeping the ADMIN accounts in reg_users (${p.schoolAdmins}); every other user is deleted.`);
    console.log("Would delete:");
    p.rows.filter((r) => r.rows > 0).forEach((r) => console.log(`  ${r.table.padEnd(34)} ${r.rows}`));
    console.log(`Total rows: ${total} in ${p.rows.filter((r) => r.rows > 0).length} tables`);
    if (!execute) {
      console.log("\nDry run only. Nothing was deleted. Re-run with --execute to delete.");
      return;
    }
    if (p.activeSystemAdmins < 1) throw new Error("No active system admin exists; run npm run admin:create first.");
    const typed = await ask(`\nThis cannot be undone. Type the database name (${dbName}) to continue: `);
    if (typed !== dbName) { console.log("Name did not match. Aborted."); process.exitCode = 1; return; }
    await wipe(db, { keepSchoolAdmins });
    console.log(keepSchoolAdmins ? "Done. System admins, schools and school admins remain. Log in as the school admin and set up again." : "Done. Only system admins remain. Log in with your system admin account and set up schools again.");
  } catch (e) {
    console.error(`Failed: ${e.message}`);
    process.exitCode = 1;
  } finally {
    await db.sequelize.close();
  }
})();
