// GET /api/school/dashboard/summary: everything the school admin's dashboard shows, for the
// school in the token (never from the request).
const { Op } = require("sequelize");
const db = require("../../models");
const { buildGroups } = require("../../utils/subjectGroups");
const { loadAccess } = require("../../utils/teacherAccess");

const TZ_OFFSET_MS = 3 * 3600 * 1000;
const levelOfClass = (c) => (c.prefix !== "FORM" ? "PRIMARY" : c.level_number <= 4 ? "O-Level" : "A-Level");
const classLabel = (c) => `${c.prefix === "FORM" ? "Form" : "Grade"} ${c.level_number}`;
const fullName = (u) => [u.first_name, u.last_name].filter(Boolean).join(" ");

const day = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10)); // DATE or DATEONLY

const sum = async (sql, schoolId) => {
  try {
    const [rows] = await db.sequelize.query(sql, { replacements: [schoolId] });
    return rows[0] || {};
  } catch {
    return {}; // finance tables not there yet
  }
};

exports.getSummary = async (req, res) => {
  try {
    const schoolId = req.user && req.user.school_id;
    // the admin, and head / academic / discipline teachers (who never get finance or the recent list)
    const access = schoolId ? await loadAccess(req) : null;
    if (!schoolId || !access || !(access.admin || access.staff)) return res.status(403).json({ code: "FORBIDDEN_ROLE", message: "Only a school admin can do this" });

    const today = new Date(Date.now() + TZ_OFFSET_MS).toISOString().slice(0, 10);
    const year = Number(today.slice(0, 4));

    const [people, classes, subjects] = await Promise.all([
      db.user.findAll({ where: { school_id: schoolId, role: { [Op.in]: ["STUDENT", "TEACHER", "PARENT"] } }, attributes: ["id", "role", "gender", "first_name", "last_name", "createdAt"], order: [["createdAt", "DESC"]] }),
      db.class_level.findAll({ where: { school_id: schoolId }, order: [["prefix", "ASC"], ["level_number", "ASC"]] }),
      db.subject.findAll({ where: { school_id: schoolId }, attributes: ["id", "school_level"] }),
    ]);
    const students = people.filter((p) => p.role === "STUDENT");
    const teachers = people.filter((p) => p.role === "TEACHER");
    const subs = classes.length ? await db.sub_class_level.findAll({ where: { class_level_id: classes.map((c) => c.id) } }) : [];

    const studentProfiles = students.length ? await db.student.findAll({ where: { user_id: students.map((s) => s.id) }, attributes: ["id", "user_id"] }) : [];
    const hist = studentProfiles.length ? await db.student_class_history.findAll({ where: { student_id: studentProfiles.map((s) => s.id), status: "CURRENT" }, order: [["academic_year", "ASC"]] }) : [];
    const current = {}; // student profile id -> latest current placement
    hist.forEach((h) => (current[h.student_id] = h));
    const placed = Object.values(current);

    const perClass = classes.map((c) => {
      const mine = placed.filter((h) => h.class_level_id === c.id);
      const splitSubs = subs.filter((s) => s.class_level_id === c.id);
      return {
        id: c.id,
        label: classLabel(c),
        school_level: levelOfClass(c),
        students: mine.length,
        sub_classes: splitSubs.map((s) => ({ id: s.id, name: s.name, students: mine.filter((h) => h.sub_class_level_id === s.id).length })),
        not_placed: splitSubs.length ? mine.filter((h) => !h.sub_class_level_id).length : 0,
      };
    });
    const byLevel = ["PRIMARY", "O-Level", "A-Level"].map((l) => ({ school_level: l, students: perClass.filter((c) => c.school_level === l).reduce((s, c) => s + c.students, 0) })).filter((l) => l.students > 0);

    // what each class takes, and which of those still have no teacher
    const subjectIds = subjects.map((x) => x.id);
    const allocs = subjectIds.length ? await db.subject_class_level.findAll({ where: { subject_id: subjectIds } }) : [];
    const offerings = subjectIds.length ? await db.class_subject.findAll({ where: { subject_id: subjectIds } }) : [];
    const subjectRows = subjects.length ? await db.subject.findAll({ where: { id: subjectIds } }) : [];
    const groups = buildGroups({ classes, streams: subs, offerings, allocs, subjects: subjectRows });
    const missing = groups.filter((g) => !g.teacher_id).length;
    const teachersWithLoad = new Set(groups.filter((g) => g.teacher_id).map((g) => g.teacher_id)).size;

    // terms
    const terms = await db.term.findAll({ where: { school_id: schoolId } });
    const present = (t) => ({ id: t.id, name: t.name, year: t.year, start_date: day(t.start_date), end_date: day(t.end_date), school_level: t.school_level });
    const currentTerms = terms.map(present).filter((t) => t.start_date <= today && today <= t.end_date);
    const upcoming = terms.map(present).filter((t) => t.start_date > today).sort((a, b) => a.start_date.localeCompare(b.start_date))[0] || null;

    // fees: the same numbers as Finances > Student fees (this year's fee structure)
    let fees = { year, structure_missing: true, total: 0, paid: 0, balance: 0, accounts: 0 };
    try {
      const { yearRows, totalsOf } = require("../finance/StudentFees");
      const r = await yearRows(schoolId, year);
      const t = totalsOf(r.rows);
      fees = { year, structure_missing: r.structure_missing, total: t.expected, paid: t.collected, balance: t.outstanding, accounts: r.rows.length };
    } catch {
      /* finance not set up yet */
    }
    const roleCount = (r) => people.filter((p) => p.role === r).length;
    const attention = [];
    const add = (key, text, link) => attention.push({ key, text, link });
    if (!classes.length) add("no_classes", "No classes yet. Create your classes first.", "/admin-dashboard/classes");
    if (!subjects.length) add("no_subjects", "No subjects yet. Add NECTA or custom subjects.", "/admin-dashboard/subject-allocation/manage");
    const unplaced = perClass.reduce((s, c) => s + c.not_placed, 0);
    if (unplaced) add("unplaced", `${unplaced} student${unplaced === 1 ? " is" : "s are"} not in a sub-class yet.`, "/admin-dashboard/classes");
    const noClass = students.length - placed.length;
    if (noClass > 0) add("no_class", `${noClass} student${noClass === 1 ? " has" : "s have"} no class.`, "/admin-dashboard/users");
    if (subjects.length && !offerings.length && classes.length) add("no_class_subjects", "Your subjects are not given to any class yet.", "/admin-dashboard/subject-allocation/classes");
    if (missing) add("unallocated", `${missing} subject${missing === 1 ? "" : "s"} across your classes still need a teacher.`, "/admin-dashboard/subject-allocation/teachers");
    if (!currentTerms.length) add("no_term", `No term is running today. Set up the ${year} terms.`, "/admin-dashboard/settings");

    res.json({
      today,
      year,
      totals: { students: roleCount("STUDENT"), teachers: roleCount("TEACHER"), parents: roleCount("PARENT"), classes: classes.length, sub_classes: subs.length, subjects: subjects.length, allocations: groups.filter((g) => g.teacher_id).length },
      gender: { male: students.filter((s) => s.gender === "MALE").length, female: students.filter((s) => s.gender === "FEMALE").length },
      by_level: byLevel,
      classes: perClass,
      teaching: { teachers_with_subjects: teachersWithLoad, teachers: teachers.length, subjects_without_teacher: missing },
      current_terms: currentTerms,
      next_term: upcoming,
      fees: access.admin ? fees : undefined,
      attention: access.admin ? attention : [], // set-up reminders are for the admin
      recent: !access.admin ? [] : people.slice(0, 6).map((p) => ({ id: p.id, name: fullName(p), role: p.role, added: p.createdAt })),
    });
  } catch (e) {
    res.status(500).json({ message: "Could not load the dashboard", error: e.message });
  }
};
