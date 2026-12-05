#!/usr/bin/env node
// Fill ONE school with demo data: 200 students (100 primary, 100 O-Level), classes with four
// sub-classes (A-D), 40 teachers, parents, subjects, subject allocations and class teachers.
//
//   npm run data:seed -- --school-email admin@myschool.tz              -> dry run, changes nothing
//   npm run data:seed -- --school-email admin@myschool.tz --execute    -> create the demo data
//   npm run data:seed -- --school-email admin@myschool.tz --exams --execute     -> add exams + marks to demo data already there
//   npm run data:seed -- --school-email admin@myschool.tz --calendar --execute  -> only the school calendar (74 events, as on anazakschools.sc.tz)
//   npm run data:seed -- --school-email admin@myschool.tz --remove --execute   -> delete it again
//
// The school is found from its admin's email (or use --school-id). The school must offer Primary or
// O-Level (a primary-only school gets Grade 1-7). Demo accounts: teacherNN@demo.shule.test /
// parentNNN@demo.shule.test, password Demo@12345. Students have no login.
require("dotenv").config();
const arg = (n) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > -1 ? process.argv[i + 1] : null;
};
const flag = (n) => process.argv.includes(`--${n}`);

(async () => {
  const db = require("../src/models");
  const { plan, seed, seedExams, seedCalendar, remove } = require("../src/utils/demoData");
  try {
    let schoolId = arg("school-id");
    const email = arg("school-email");
    if (!schoolId && email) {
      const admin = await db.user.findOne({ where: { email: email.toLowerCase(), role: "ADMIN" } });
      if (!admin || !admin.school_id) throw new Error(`No school admin found with the email ${email}`);
      schoolId = admin.school_id;
    }
    if (!schoolId) throw new Error("Say which school: --school-email <school admin email> (or --school-id <id>)");

    const p = await plan(db, schoolId);
    console.log(`School  : ${p.school_name}`);
    console.log(`Demo data already there: ${p.existing.teachers} teachers, ${p.existing.parents} parents, ${p.existing.students} students`);
    if (flag("remove")) {
      if (!flag("execute")) return console.log("\nDry run. Add --execute to delete the demo teachers, parents and students (classes and subjects stay).");
      const r = await remove(db, schoolId);
      return console.log(`Removed ${r.removed} demo accounts and their allocations, roles and class records.`);
    }
    if (flag("calendar")) {
      if (!flag("execute")) return console.log("\nDry run. Add --execute to add the school calendar (74 events of a real school year) to this school.");
      const r = await seedCalendar(db, schoolId);
      return console.log(`Done: ${r.events_created} calendar events added for ${r.year} (${r.events_total - r.events_created} were already there).`);
    }
    if (flag("exams")) {
      if (!flag("execute")) return console.log("\nDry run. Add --execute to create an exam for every calendar exam that has already started (Grade 4 only for the Standard 4 national assessment) with marks for the demo students already in this school.");
      const r = await seedExams(db, schoolId);
      return console.log(`Done: ${r.exams_created} exams created from ${r.calendar_exams} calendar exams of ${r.year} that have already started (${r.skipped_future} still ahead, skipped), ${r.marks_created} marks entered for the demo students.`);
    }
    console.log(`Would create: ${p.will_create.students} students, ${p.will_create.teachers} teachers, ${p.will_create.parents} parents, ${p.will_create.classes} classes x 4 sub-classes (${p.will_create.sub_classes})`);
    if (p.missing_levels.length) console.log("NOTE: the school offers neither Primary nor O-Level yet, so seeding will be refused.");
    if (!flag("execute")) return console.log("\nDry run only. Nothing was created. Re-run with --execute to create the demo data.");
    const r = await seed(db, schoolId);
    console.log(`Done: ${r.students} students, ${r.teachers} teachers, ${r.parents} parents, ${r.classes} classes (${r.sub_classes} sub-classes), ${r.subjects} subjects, ${r.allocations} subject allocations, ${r.roles} teacher roles, ${r.exams} exams with ${r.marks} marks.`);
    console.log(`Log in as a demo teacher: ${r.example_login}  password: ${r.password}`);
  } catch (e) {
    console.error(`Failed: ${e.message}`);
    process.exitCode = 1;
  } finally {
    await db.sequelize.close();
  }
})();
