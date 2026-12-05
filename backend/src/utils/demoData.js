// Demo data for one school: 200 students (100 primary, 100 O-Level), 4 sub-classes (A-D) in
// every class, 40 teachers with class teachers, head teacher and subject allocations.
// Everything is recognisable and removable: demo teachers/parents use @demo.shule.test emails,
// demo students use admission numbers DEMO-0001..., usernames demo.student.NNNN.
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const { NECTA_SUBJECTS } = require("../config/nectaSubjects");
const { PRESETS } = require("../config/gradingPresets");
const { buildGroups } = require("./subjectGroups");
const { gradeFor } = require("./grading");

const DEMO_DOMAIN = "@demo.shule.test";
const DEMO_PASSWORD = "Demo@12345";
const TEACHERS = 40;
const PARENTS = 100;
const SUBS = ["A", "B", "C", "D"];
// Which classes the demo fills depends on what the school offers: Primary and O-Level together get
// Grade 4-7 and Form 1-4 (100 students each); a primary-only school gets Grade 1-7, an O-Level-only
// school Form 1-4 (about 200 students either way).
const levelsFor = (offered) => {
  const primary = offered.includes("PRIMARY");
  const olevel = offered.includes("O-Level");
  const out = [];
  if (primary) out.push(olevel ? { level: "PRIMARY", prefix: "GRADE", numbers: [4, 5, 6, 7], students: 100, firstAge: 10 } : { level: "PRIMARY", prefix: "GRADE", numbers: [1, 2, 3, 4, 5, 6, 7], students: 196, firstAge: 7 });
  if (olevel) out.push({ level: "O-Level", prefix: "FORM", numbers: [1, 2, 3, 4], students: primary ? 100 : 200, firstAge: 14 });
  return out;
};
const parseLevels = (v) => {
  if (Array.isArray(v)) return v;
  try {
    return JSON.parse(v || "[]");
  } catch {
    return [];
  }
};
// O-Level subjects taught in the demo (primary uses all six PSLE subjects)
const O_LEVEL_CODES = ["011", "012", "013", "021", "022", "031", "032", "033", "041", "034", "061", "036"];

const FIRST_M = ["Juma", "Baraka", "Hamisi", "Salum", "Rashidi", "Elias", "Daudi", "Emmanuel", "Joseph", "Peter", "Ibrahim", "Mussa", "Godfrey", "Frank", "Kelvin", "Said", "Amani", "Erasto", "Gaudence", "Hassan"];
const FIRST_F = ["Neema", "Asha", "Zawadi", "Rehema", "Fatuma", "Mariam", "Grace", "Upendo", "Happiness", "Amina", "Esther", "Saida", "Witness", "Joyce", "Furaha", "Zainabu", "Agnes", "Beatrice", "Doreen", "Latifa"];
const LAST = ["Mushi", "Kimaro", "Mwakyusa", "Massawe", "Mrema", "Lyimo", "Shirima", "Mollel", "Msuya", "Kileo", "Swai", "Temba", "Mbwambo", "Chuwa", "Mtui", "Ngowi", "Kessy", "Mosha", "Nyerere", "Mkapa", "Mwinyi", "Kikwete", "Bakari", "Hassan", "Ally", "Mohamed", "Juma", "Mwangi", "Sanga", "Kihwele", "Mgaya", "Mtega", "Komba", "Haule", "Nkya", "Makyao", "Minja", "Tarimo", "Urio", "Pallangyo"];

// small deterministic PRNG so the same data comes out every run
const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pad = (n, w) => String(n).padStart(w, "0");
const tzYear = () => new Date(Date.now() + 3 * 3600 * 1000).getUTCFullYear();

async function demoUsers(db, schoolId) {
  return db.user.findAll({
    where: { school_id: schoolId, [Op.or]: [{ email: { [Op.like]: `%${DEMO_DOMAIN}` } }, { username: { [Op.like]: "demo.student.%" } }] },
    attributes: ["id", "role"],
  });
}

async function plan(db, schoolId) {
  const school = await db.school.findByPk(schoolId);
  if (!school) throw new Error("School not found");
  const LEVELS = levelsFor(parseLevels(school.school_levels));
  // the demo needs Primary or O-Level; a school that offers neither cannot be filled
  const missing = LEVELS.length ? [] : ["Primary or O-Level"];
  const existing = await demoUsers(db, schoolId);
  const count = (r) => existing.filter((u) => u.role === r).length;
  return {
    school_name: school.school_name,
    LEVELS,
    missing_levels: missing,
    existing: { teachers: count("TEACHER"), parents: count("PARENT"), students: count("STUDENT") },
    will_create: { teachers: TEACHERS, parents: PARENTS, students: LEVELS.reduce((s, l) => s + l.students, 0), classes: LEVELS.reduce((s, l) => s + l.numbers.length, 0), sub_classes: LEVELS.reduce((s, l) => s + l.numbers.length, 0) * SUBS.length },
  };
}

async function seedPeople(db, schoolId) {
  const schoolRow = await db.school.findByPk(schoolId);
  let resTypes = schoolRow && schoolRow.residence_types;
  if (typeof resTypes === "string") { try { resTypes = JSON.parse(resTypes); } catch { resTypes = null; } }
  if (!Array.isArray(resTypes) || !resTypes.length) resTypes = ["DAY"];
  // one kind offered: everybody; both: about a third board
  const residencePick = (n) => (resTypes.length === 1 ? resTypes[0] : n % 3 === 0 ? "BOARDING" : "DAY");
  const p = await plan(db, schoolId);
  if (p.missing_levels.length) throw new Error(`This school offers neither Primary nor O-Level. Add one in Settings > School Setup first.`);
  const LEVELS = p.LEVELS;
  if (p.existing.teachers + p.existing.students + p.existing.parents > 0) throw new Error("Demo data is already in this school. Remove it first (--remove) to start again.");

  const rand = rng(20261106);
  const hash = await bcrypt.hash(DEMO_PASSWORD, 8); // one cheap hash shared by every demo account
  const year = tzYear();
  const t = await db.sequelize.transaction();
  try {
    const user = (o) => ({ id: require("crypto").randomUUID(), password: hash, school_id: schoolId, status: true, must_change_password: false, ...o });

    // ---- teachers
    const teacherUsers = [];
    for (let i = 0; i < TEACHERS; i++) {
      const female = i % 2 === 1;
      const first = (female ? FIRST_F : FIRST_M)[(i * 7) % 20];
      const last = LAST[(i * 3 + 5) % LAST.length];
      teacherUsers.push(user({ username: `teacher${pad(i + 1, 2)}${DEMO_DOMAIN}`, email: `teacher${pad(i + 1, 2)}${DEMO_DOMAIN}`, first_name: first, last_name: last, role: "TEACHER", gender: female ? "FEMALE" : "MALE", phone: `0754${pad(100000 + i * 37, 6)}`.slice(0, 10) }));
    }
    // ---- parents (each has two children)
    const parentUsers = [];
    for (let i = 0; i < PARENTS; i++) {
      const female = rand() < 0.5;
      const first = (female ? FIRST_F : FIRST_M)[Math.floor(rand() * 20)];
      parentUsers.push(user({ username: `parent${pad(i + 1, 3)}${DEMO_DOMAIN}`, email: `parent${pad(i + 1, 3)}${DEMO_DOMAIN}`, first_name: first, last_name: LAST[Math.floor(rand() * LAST.length)], role: "PARENT", gender: female ? "FEMALE" : "MALE", phone: `0713${pad(200000 + i * 53, 6)}`.slice(0, 10) }));
    }
    await db.user.bulkCreate([...teacherUsers, ...parentUsers], { transaction: t });
    const teachers = await db.teacher.bulkCreate(teacherUsers.map((u) => ({ user_id: u.id })), { transaction: t });
    const parents = await db.parent.bulkCreate(parentUsers.map((u) => ({ user_id: u.id })), { transaction: t });

    // ---- classes, sub-classes
    const classes = []; // { level, cl, subs[] }
    for (const L of LEVELS) {
      for (const n of L.numbers) {
        const [cl] = await db.class_level.findOrCreate({ where: { school_id: schoolId, prefix: L.prefix, level_number: n }, defaults: { school_id: schoolId, prefix: L.prefix, level_number: n }, transaction: t });
        const subs = [];
        for (const name of SUBS) {
          const [s] = await db.sub_class_level.findOrCreate({ where: { class_level_id: cl.id, name }, defaults: { class_level_id: cl.id, name }, transaction: t });
          subs.push(s);
        }
        classes.push({ L, n, cl, subs });
      }
    }

    // ---- students: 25 per class, spread over A-D, two children per parent
    const studentUsers = [];
    const studentRows = [];
    const placements = [];
    let seq = 0;
    for (const { L, n, cl, subs } of classes) {
      const per = L.students / L.numbers.length;
      for (let k = 0; k < per; k++) {
        seq++;
        const parentIdx = (seq - 1) % PARENTS; // students 1..100 -> parents 1..100, 101..200 -> again (two children each)
        const par = parentUsers[parentIdx];
        const female = rand() < 0.5;
        const u = user({
          username: `demo.student.${pad(seq, 4)}`,
          email: null,
          password: hash,
          first_name: (female ? FIRST_F : FIRST_M)[Math.floor(rand() * 20)],
          middle_name: par.first_name,
          last_name: par.last_name,
          role: "STUDENT",
          gender: female ? "FEMALE" : "MALE",
          must_change_password: false,
        });
        studentUsers.push(u);
        const age = L.firstAge + (n - L.numbers[0]);
        const dob = new Date(Date.UTC(year - age, Math.floor(rand() * 12), 1 + Math.floor(rand() * 28)));
        studentRows.push({ user_id: u.id, school_id: schoolId, parent_id: parents[parentIdx].id, admission_no: `DEMO-${pad(seq, 4)}`, date_of_birth: dob, residence: residencePick(seq) });
        placements.push({ cl, sub: subs[k % subs.length] });
      }
    }
    await db.user.bulkCreate(studentUsers, { transaction: t });
    const students = await db.student.bulkCreate(studentRows, { transaction: t });
    await db.student_class_history.bulkCreate(students.map((s, i) => ({ student_id: s.id, class_level_id: placements[i].cl.id, sub_class_level_id: placements[i].sub.id, academic_year: year, status: "CURRENT" })), { transaction: t });

    // ---- subjects (NECTA), then one teacher per subject per class
    const wanted = [
      ...NECTA_SUBJECTS.PRIMARY.subjects.map(([c, nme]) => ({ level: "PRIMARY", code: c, name: nme })),
      ...NECTA_SUBJECTS["O-Level"].subjects.filter(([c]) => O_LEVEL_CODES.includes(c)).map(([c, nme]) => ({ level: "O-Level", code: c, name: nme })),
    ];
    const subjectRows = [];
    for (const w of wanted) {
      const found = await db.subject.findOne({ where: { school_id: schoolId, school_level: w.level, [Op.or]: [{ subject_code: w.code }, { subject_name: w.name }] }, transaction: t });
      subjectRows.push(found || (await db.subject.create({ school_id: schoolId, school_level: w.level, subject_name: w.name, subject_code: w.code, source: "NECTA" }, { transaction: t })));
    }
    // What each class takes, then a teacher for most of it. Some classes do not take every subject
    // (Commerce and ICS only in Form 3-4, Agriculture only in sub-classes A and B of Form 1-2) and
    // ICS has no teacher yet, so the "not allocated" filter has something to show.
    const codeOf = (w) => w.code;
    let allocations = 0;
    const offered = []; // { si, cl, subIds: null | [subClassId] }
    for (const { L, n, cl, subs } of classes) {
      const classIdx = L.numbers.indexOf(n);
      for (let si = 0; si < wanted.length; si++) {
        if (wanted[si].level !== L.level) continue;
        const code = codeOf(wanted[si]);
        if (L.level === "O-Level" && (code === "061" || code === "036") && classIdx < 2) continue; // Form 1-2 do not take them
        const subIds = L.level === "O-Level" && code === "034" ? (classIdx < 2 ? subs.slice(0, 2).map((x) => x.id) : null) : null;
        if (L.level === "O-Level" && code === "034" && classIdx >= 2) continue; // not offered in Form 3-4
        offered.push({ si, cl, subs, subIds, code, classIdx });
      }
    }
    for (const o of offered) {
      const subjectId = subjectRows[o.si].id;
      if (await db.class_subject.count({ where: { subject_id: subjectId, class_level_id: o.cl.id }, transaction: t })) continue;
      if (o.subIds) for (const sid of o.subIds) await db.class_subject.create({ subject_id: subjectId, class_level_id: o.cl.id, sub_class_level_id: sid }, { transaction: t });
      else await db.class_subject.create({ subject_id: subjectId, class_level_id: o.cl.id, sub_class_level_id: null }, { transaction: t });
      if (o.code === "036") continue; // ICS: no teacher yet
      const teacher = teachers[(o.si + (o.classIdx >= 2 ? wanted.length : 0)) % TEACHERS];
      const exists = await db.subject_class_level.count({ where: { subject_id: subjectId, class_level_id: o.cl.id }, transaction: t });
      if (exists) continue;
      if (o.subIds) for (const sid of o.subIds) { await db.subject_class_level.create({ subject_id: subjectId, class_level_id: o.cl.id, sub_class_level_id: sid, teacher_id: teacher.id }, { transaction: t }); allocations++; }
      else { await db.subject_class_level.create({ subject_id: subjectId, class_level_id: o.cl.id, sub_class_level_id: null, teacher_id: teacher.id }, { transaction: t }); allocations++; }
    }

    // ---- roles: a class teacher for every sub-class, plus school-wide roles
    const roles = [];
    let i = 0;
    for (const { cl, subs } of classes) {
      for (const s of subs) roles.push({ teacher_id: teachers[(i++ + 8) % TEACHERS].id, role: "CLASS_TEACHER", class_level_id: cl.id, sub_class_level_id: s.id });
    }
    const hasHead = await db.teacher_role.count({ where: { role: "HEAD_TEACHER", teacher_id: { [Op.in]: (await db.teacher.findAll({ include: [{ model: db.user, required: true, where: { school_id: schoolId }, attributes: ["id"] }], attributes: ["id"], transaction: t })).map((x) => x.id) } }, transaction: t });
    if (!hasHead) roles.push({ teacher_id: teachers[36].id, role: "HEAD_TEACHER" });
    roles.push({ teacher_id: teachers[37].id, role: "ACADEMIC" }, { teacher_id: teachers[38].id, role: "DISCIPLINE" });
    await db.teacher_role.bulkCreate(roles, { transaction: t });

    await t.commit();
    return { offered: offered.length, teachers: teachers.length, parents: parents.length, students: students.length, classes: classes.length, sub_classes: classes.length * SUBS.length, subjects: subjectRows.length, allocations, roles: roles.length, password: DEMO_PASSWORD, example_login: `teacher01${DEMO_DOMAIN}` };
  } catch (e) {
    await t.rollback();
    throw e;
  }
}


// People, classes, subjects and allocations first, then the calendar, then the exams and marks on top.
async function seed(db, schoolId) {
  const r = await seedPeople(db, schoolId);
  const ex = await seedExams(db, schoolId);
  return { ...r, exams: ex.exams_created, marks: ex.marks_created, calendar_events: ex.calendar_events };
}

// The school calendar of a real school (anazakschools.sc.tz, 2026) for the current year: 74 events
// with participants, activity and venue. Each exam event becomes a type of examination of its name. Safe to run again (an event is found by title and first day).
async function seedCalendar(db, schoolId) {
  const year = tzYear();
  const pad = (n) => String(n).padStart(2, "0");
  let created = 0;
  for (const [sm, sd, em, ed, title, participants, activity, venue, kind] of DEMO_CALENDAR) {
    const start_date = `${year}-${pad(sm)}-${pad(sd)}`;
    let ev = await db.calendar_event.findOne({ where: { school_id: schoolId, title, start_date } });
    if (!ev) {
      ev = await db.calendar_event.create({ school_id: schoolId, title, start_date, end_date: `${year}-${pad(em)}-${pad(ed)}`, kind, participants, activity: activity || null, venue: venue || null });
      created++;
    }
    if (kind === "EXAM") {
      const type = await typeForEvent(db, schoolId, ev);
      if (ev.exam_type_id !== type.id) await ev.update({ exam_type_id: type.id });
    }
  }
  return { year, events_created: created, events_total: DEMO_CALENDAR.length };
}

// Exams and marks for the demo students: one exam for every exam on the school calendar that has already started (the
// Standard 4 national assessment for Grade 4 only), for every subject a class takes (one exam per sub-class), with marks for every demo student. Each student
// has a steady ability, so rankings look believable. Marks are only written for demo students and
// a school's grading scale is only filled in when the level has none. Safe to run again.
// day offsets from the start of each term
const DEMO_CALENDAR = require("./demoCalendar");
const { typeForEvent } = require("./examTypes");
const EXAM_TYPES = [
  // the kinds of exam a real school calendar holds (e.g. anazakschools.sc.tz): each term has them
  { name: "Monthly Test", offset: 50, spread: 8 },
  { name: "Mid-term Exam", offset: 85, spread: 10 },
  { name: "End of Term Exam", offset: 150, spread: 12 },
];
const addDays = (ymd, n) => new Date(Date.parse(ymd + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const absent = (key) => [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 33 === 0;
async function seedExams(db, schoolId) {
  const year = tzYear();
  const demoStudents = await db.student.findAll({ where: { admission_no: { [Op.like]: "DEMO-%" } } });
  const users = demoStudents.length ? await db.user.findAll({ where: { id: demoStudents.map((s) => s.user_id), school_id: schoolId }, attributes: ["id"] }) : [];
  const mine = new Set(users.map((u) => u.id));
  const students = demoStudents.filter((s) => mine.has(s.user_id));
  if (!students.length) throw new Error("There are no demo students in this school yet. Seed the demo data first.");

  const t = await db.sequelize.transaction();
  try {
    // which kinds of calendar exam each term gets (the type of an exam is its calendar exam)
    // the school calendar (a real school's year); its exam events decide the days of the exams
    const pad = (n) => String(n).padStart(2, "0");
    const events = [];
    const category = {};
    for (const [sm, sd, em, ed, title, participants, activity, venue, kind, typeName] of DEMO_CALENDAR) {
      const start_date = `${year}-${pad(sm)}-${pad(sd)}`;
      const end_date = `${year}-${pad(em)}-${pad(ed)}`;
      const where = { school_id: schoolId, title, start_date };
      let ev = await db.calendar_event.findOne({ where, transaction: t });
      if (!ev) ev = await db.calendar_event.create({ ...where, end_date, kind, participants, activity: activity || null, venue: venue || null }, { transaction: t });
      if (kind === "EXAM") {
        const type = await typeForEvent(db, schoolId, ev, t);
        if (ev.exam_type_id !== type.id) await ev.update({ exam_type_id: type.id }, { transaction: t });
        category[ev.id] = typeName;
      }
      events.push(ev);
    }
    const dayOf = (d) => new Date(d).toISOString().slice(0, 10);
    // terms: the school's own if it has them, otherwise two terms of the year (Primary + O-Level calendar)
    const termsByBucket = {};
    const termsFor = async (bucket) => {
      if (termsByBucket[bucket]) return termsByBucket[bucket];
      let terms = await db.term.findAll({ where: { school_id: schoolId, year, school_level: bucket }, order: [["term_order", "ASC"]], transaction: t });
      if (!terms.length) {
        if (!(await db.school_term_setting.count({ where: { school_id: schoolId }, transaction: t }))) await db.school_term_setting.create({ school_id: schoolId, terms_per_year: 2, payment_plan: "TWO_TERMS" }, { transaction: t });
        await db.term.bulkCreate([
          { school_id: schoolId, name: "Term 1", term_order: 1, year, start_date: `${year}-01-05`, end_date: `${year}-06-26`, school_level: bucket },
          { school_id: schoolId, name: "Term 2", term_order: 2, year, start_date: `${year}-07-06`, end_date: `${year}-12-11`, school_level: bucket },
        ], { transaction: t });
        terms = await db.term.findAll({ where: { school_id: schoolId, year, school_level: bucket }, order: [["term_order", "ASC"]], transaction: t });
      }
      termsByBucket[bucket] = terms.slice(0, 2);
      return termsByBucket[bucket];
    };

    // what is examined where
    const [classes, subjects] = await Promise.all([
      db.class_level.findAll({ where: { school_id: schoolId }, transaction: t }),
      db.subject.findAll({ where: { school_id: schoolId }, transaction: t }),
    ]);
    const streams = classes.length ? await db.sub_class_level.findAll({ where: { class_level_id: classes.map((c) => c.id) }, transaction: t }) : [];
    const offerings = subjects.length ? await db.class_subject.findAll({ where: { subject_id: subjects.map((x) => x.id) }, transaction: t }) : [];
    const groups = buildGroups({ classes, streams, offerings, allocs: [], subjects });
    const subjectBy = Object.fromEntries(subjects.map((x) => [x.id, x]));

    // grading scale per level (only when the school has none)
    const ranges = {};
    for (const level of [...new Set(groups.map((g) => g.school_level))]) {
      let rows = await db.school_grade_format.findAll({ where: { school_id: schoolId, school_level: level }, transaction: t });
      if (!rows.length) {
        const preset = Object.values(PRESETS).find((p) => p.school_level === level);
        if (preset) {
          await db.school_grade_format.bulkCreate(preset.bands.map(([grade, start_value, end_value, points]) => ({ school_id: schoolId, school_level: level, grade, start_value, end_value, points })), { transaction: t });
          rows = await db.school_grade_format.findAll({ where: { school_id: schoolId, school_level: level }, transaction: t });
        }
      }
      ranges[level] = rows.map((r) => ({ grade: r.grade, start_value: r.start_value, end_value: r.end_value, points: r.points }));
    }

    // who sits what: current class + sub-class of each demo student
    const hist = await db.student_class_history.findAll({ where: { student_id: students.map((x) => x.id), status: "CURRENT" }, transaction: t });
    const rand = rng(777);
    const ability = {};
    for (const s of students) ability[s.id] = 38 + rand() * 50; // 38..88: steady strength of each student
    const subjectBias = {};
    for (const g of groups) if (!(g.subject_id in subjectBias)) subjectBias[g.subject_id] = (rand() - 0.5) * 12;

    let created = 0;
    let marks = 0;
    // only exams whose first day has come: nothing is created for a date that is still ahead
    const today = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
    const examEvents = events.filter((x) => x.kind === "EXAM" && dayOf(x.start_date) <= today).sort((x, y) => dayOf(x.start_date).localeCompare(dayOf(y.start_date)));
    const ymdOf = (d) => new Date(d).toISOString().slice(0, 10);
    for (const g of groups) {
      const bucket = g.school_level === "A-Level" ? "A-Level" : "PRIMARY";
      const terms = await termsFor(bucket);
      for (const [ti, term] of terms.entries()) {
        const start = ymdOf(term.start_date);
        const end = ymdOf(term.end_date);
        // every exam on the calendar that has already started and falls in this term
        for (const ev of examEvents) {
          const date = dayOf(ev.start_date);
          if (date < start || date > end) continue;
          // the national assessment is for Grade 4 only
          if (/standard\s*4|grade\s*4/i.test(ev.title) && /national/i.test(ev.title) && g.class_label !== "Grade 4") continue;
          const ty = { spread: ({ "Monthly Test": 8, "Mid-term Exam": 10, "End of Term Exam": 12 })[category[ev.id]] || 10 };
          const where = { school_id: schoolId, exam_type_id: ev.exam_type_id, term_id: term.id, subject_id: g.subject_id, class_level_id: g.class_level_id, sub_class_level_id: g.sub_class_level_id || null };
          let exam = await db.exam.findOne({ where, transaction: t });
          if (!exam && ti === 0) {
            // an exam made by an earlier version of this seed (no term): move it into the first term
            const old = await db.exam.findOne({ where: { ...where, term_id: null, exam_year: year }, transaction: t });
            if (old) {
              await old.update({ term_id: term.id, exam_date: date }, { transaction: t });
              exam = old;
            }
          }
          if (!exam) {
            exam = await db.exam.create({ ...where, event_id: ev.id, exam_year: term.year, exam_date: date, max_marks: 100 }, { transaction: t });
            created++;
          } else if (ev && !exam.event_id) {
            await exam.update({ event_id: ev.id, exam_date: date }, { transaction: t });
          }
          const roster = hist.filter((h) => h.class_level_id === g.class_level_id && (!g.sub_class_level_id || h.sub_class_level_id === g.sub_class_level_id));
          const have = new Set((await db.exam_result.findAll({ where: { exam_id: exam.id }, attributes: ["student_id"], transaction: t })).map((r) => r.student_id));
          const rows = [];
          for (const h of roster) {
            if (have.has(h.student_id)) continue;
            if (absent(exam.id + h.student_id)) continue; // a few absent students (same ones on every run)
            const m = Math.max(2, Math.min(100, Math.round(ability[h.student_id] + subjectBias[g.subject_id] + (rand() - 0.5) * 2 * ty.spread)));
            const hit = gradeFor(m, ranges[g.school_level] || []);
            rows.push({ exam_id: exam.id, student_id: h.student_id, marks: m, grade: hit ? hit.grade : null, points: hit && hit.points !== null && hit.points !== undefined ? Number(hit.points) : null });
          }
          if (rows.length) {
            await db.exam_result.bulkCreate(rows, { transaction: t });
            marks += rows.length;
          }
        }
      }
    }
    await t.commit();
    return { year, calendar_events: events.length, calendar_exams: examEvents.length, skipped_future: events.filter((x) => x.kind === "EXAM").length - examEvents.length, exams_created: created, marks_created: marks, groups: groups.length };
  } catch (e) {
    await t.rollback();
    throw e;
  }
}

// Removes the demo people and everything hanging on them. Classes, sub-classes and subjects stay
// (they are harmless structure and may now hold real data).
async function remove(db, schoolId) {
  const users = await demoUsers(db, schoolId);
  if (!users.length) return { removed: 0 };
  const ids = users.map((u) => u.id);
  const t = await db.sequelize.transaction();
  try {
    const teachers = (await db.teacher.findAll({ where: { user_id: ids }, transaction: t })).map((x) => x.id);
    const students = (await db.student.findAll({ where: { user_id: ids }, transaction: t })).map((x) => x.id);
    const parents = (await db.parent.findAll({ where: { user_id: ids }, transaction: t })).map((x) => x.id);
    if (teachers.length) {
      await db.subject_class_level.destroy({ where: { teacher_id: teachers }, transaction: t });
      await db.teacher_role.destroy({ where: { teacher_id: teachers }, transaction: t });
    }
    if (students.length) {
      // marks of demo students, and the exams that only had demo marks
      const res = await db.exam_result.findAll({ where: { student_id: students }, attributes: ["exam_id"], transaction: t });
      const examIds = [...new Set(res.map((r) => r.exam_id))];
      await db.exam_result.destroy({ where: { student_id: students }, transaction: t });
      for (const id of examIds) if (!(await db.exam_result.count({ where: { exam_id: id }, transaction: t }))) await db.exam.destroy({ where: { id }, transaction: t });
      await db.student_class_history.destroy({ where: { student_id: students }, transaction: t });
      await db.student.destroy({ where: { id: students }, transaction: t });
    }
    if (parents.length) {
      await db.student.update({ parent_id: null }, { where: { parent_id: parents }, transaction: t });
      await db.parent.destroy({ where: { id: parents }, transaction: t });
    }
    if (teachers.length) await db.teacher.destroy({ where: { id: teachers }, transaction: t });
    await db.user.destroy({ where: { id: ids }, transaction: t });
    await t.commit();
    return { removed: ids.length };
  } catch (e) {
    await t.rollback();
    throw e;
  }
}

module.exports = { plan, seed, seedExams, seedCalendar, remove, DEMO_DOMAIN, DEMO_PASSWORD };
