// Exams (one subject for one class or sub-class) and the marks students get in them.
// Creating an exam "for every sub-class" makes one exam per sub-class that takes the subject;
// "for chosen sub-classes" makes one per chosen sub-class. A class that is not split gets one.
// Only subjects a class actually takes (res_class_subjects) can be examined.
const db = require("../../models");
const { buildGroups, classLabel, levelOfClass } = require("../../utils/subjectGroups");
const { gradeFor } = require("../../utils/grading");
const { fullName } = require("../../utils/examReport");
const { listTypes } = require("./ExamType");
const { loadAccess, inScope } = require("../../utils/teacherAccess");

const { Exam, ExamResult } = { Exam: db.exam, ExamResult: db.exam_result };
const ExamType = db.exam_type;
const { typeForEvent } = require("../../utils/examTypes");

const fail = (status, message, code, extra) => Object.assign(new Error(message), { status, code, extra });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.extra || {}), ...(e.status ? {} : { error: e.message }) });
const schoolOf = (req, write) => {
  const id = req.user && req.user.school_id;
  if (!id || (write && !["ADMIN", "TEACHER"].includes(req.user.role)) || (!write && !["ADMIN", "TEACHER"].includes(req.user.role))) throw fail(403, write ? "Only a school admin can do this" : "Only school staff can see exams", "FORBIDDEN_ROLE");
  return id;
};
const TZ_OFFSET_MS = 3 * 3600 * 1000;
const todayTz = () => new Date(Date.now() + TZ_OFFSET_MS).toISOString().slice(0, 10);
const ymd = (d) => new Date(d).toISOString().slice(0, 10);
// Primary and O-Level share one term calendar ("PRIMARY"); A-Level has its own.
const bucketOf = (level) => (level === "A-Level" ? "A-Level" : "PRIMARY");
const termStatus = (t) => {
  const today = todayTz();
  return ymd(t.end_date) < today ? "ENDED" : ymd(t.start_date) > today ? "UPCOMING" : "CURRENT";
};
const assertTermOpen = async (exam) => {
  if (!exam.term_id) return;
  const t = await db.term.findByPk(exam.term_id);
  if (t && termStatus(t) === "ENDED") throw fail(409, `${t.name} ${t.year} ended on ${ymd(t.end_date)}. Its exams can be viewed but no longer changed.`, "TERM_OVER");
};
const isUuid = (v) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

// ---- helpers -------------------------------------------------------------
const rangesFor = async (schoolId, level) => db.school_grade_format.findAll({ where: { school_id: schoolId, school_level: level } });
const markGrade = (marks, max, ranges) => {
  const hit = gradeFor((Number(marks) / Number(max)) * 100, ranges.map((r) => ({ ...r.get(), start_value: r.start_value, end_value: r.end_value })));
  return hit ? { grade: hit.grade, points: hit.points === null || hit.points === undefined ? null : Number(hit.points) } : { grade: null, points: null };
};

const describe = async (schoolId, exams) => {
  if (!exams.length) return [];
  const uniq = (k) => [...new Set(exams.map((e) => e[k]).filter(Boolean))];
  const [types, subjects, classes, streams, terms, counts, events] = await Promise.all([
    ExamType.findAll({ where: { id: uniq("exam_type_id") } }),
    db.subject.findAll({ where: { id: uniq("subject_id") } }),
    db.class_level.findAll({ where: { id: uniq("class_level_id") } }),
    db.sub_class_level.findAll({ where: { id: uniq("sub_class_level_id") } }),
    uniq("term_id").length ? db.term.findAll({ where: { id: uniq("term_id") } }) : [],
    ExamResult.findAll({ where: { exam_id: exams.map((e) => e.id) }, attributes: ["exam_id"] }),
    uniq("event_id").length ? db.calendar_event.findAll({ where: { id: uniq("event_id") } }) : [],
  ]);
  const by = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const T = by(types), S = by(subjects), C = by(classes), X = by(streams), M = by(terms), V = by(events);
  const n = {};
  counts.forEach((r) => (n[r.exam_id] = (n[r.exam_id] || 0) + 1));
  return exams.map((e) => ({
    id: e.id,
    exam_type_id: e.exam_type_id,
    exam_type: T[e.exam_type_id] ? T[e.exam_type_id].name : "",
    exam_year: e.exam_year,
    event_id: e.event_id || null,
    event: e.event_id && V[e.event_id] ? V[e.event_id].title : null,
    term_id: e.term_id || null,
    term: e.term_id && M[e.term_id] ? M[e.term_id].name : null,
    term_status: e.term_id && M[e.term_id] ? termStatus(M[e.term_id]) : null,
    subject_id: e.subject_id,
    subject: S[e.subject_id] ? S[e.subject_id].subject_name : "",
    code: S[e.subject_id] ? S[e.subject_id].subject_code || "" : "",
    class_level_id: e.class_level_id,
    class_label: C[e.class_level_id] ? classLabel(C[e.class_level_id]) : "",
    sub_class_level_id: e.sub_class_level_id || null,
    sub_class: e.sub_class_level_id && X[e.sub_class_level_id] ? X[e.sub_class_level_id].name : null,
    exam_date: e.exam_date,
    max_marks: e.max_marks,
    results: n[e.id] || 0,
  }));
};

const ownExam = async (req, schoolId) => {
  if (!isUuid(req.params.id)) throw fail(404, "Exam not found", "NOT_FOUND");
  const e = await Exam.findOne({ where: { id: req.params.id, school_id: schoolId } });
  if (!e) throw fail(404, "Exam not found", "NOT_FOUND");
  return e;
};

// students who sit this exam: current students of the class (and sub-class when the exam is for one)
const rosterOf = async (exam) => {
  const where = { class_level_id: exam.class_level_id, status: "CURRENT" };
  if (exam.sub_class_level_id) where.sub_class_level_id = exam.sub_class_level_id;
  const hist = await db.student_class_history.findAll({ where });
  const students = hist.length ? await db.student.findAll({ where: { id: hist.map((h) => h.student_id) } }) : [];
  const users = students.length ? await db.user.findAll({ where: { id: students.map((s) => s.user_id), school_id: exam.school_id } }) : [];
  const U = Object.fromEntries(users.map((u) => [u.id, u]));
  return students
    .filter((s) => U[s.user_id])
    .map((s) => ({ student_id: s.id, name: fullName(U[s.user_id]), admission_no: s.admission_no || "" }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

// ---- handlers ------------------------------------------------------------
// GET /api/exam/options: everything the filters and the create form need
exports.options = async (req, res) => {
  try {
    const schoolId = schoolOf(req, false);
    const [types, terms, classes, streams, subjects, offerings, events] = await Promise.all([
      listTypes(schoolId),
      db.term.findAll({ where: { school_id: schoolId }, order: [["year", "DESC"], ["term_order", "ASC"]] }),
      db.class_level.findAll({ where: { school_id: schoolId }, order: [["prefix", "ASC"], ["level_number", "ASC"]] }),
      db.sub_class_level.findAll({ order: [["name", "ASC"]] }),
      db.subject.findAll({ where: { school_id: schoolId }, order: [["subject_name", "ASC"]] }),
      db.class_subject.findAll(),
      db.calendar_event.findAll({ where: { school_id: schoolId, kind: "EXAM" }, order: [["start_date", "ASC"]] }),
    ]);
    const mine = new Set(classes.map((c) => c.id));
    const subjectIds = new Set(subjects.map((s) => s.id));
    const groups = buildGroups({ classes, streams: streams.filter((s) => mine.has(s.class_level_id)), offerings: offerings.filter((o) => subjectIds.has(o.subject_id)), allocs: [], subjects });
    const access = await loadAccess(req);
    const seen = (cid, sid) => inScope(access, cid, sid || null);
    res.json({
      types,
      terms: terms.map((t) => ({ id: t.id, name: t.name, year: t.year, term_order: t.term_order, school_level: t.school_level, start_date: ymd(t.start_date), end_date: ymd(t.end_date), status: termStatus(t) })),
      today: todayTz(),
      // exam events of the school calendar: choosing one fixes the type and the days of an exam
      events: events.map((v) => ({ id: v.id, title: v.title, start_date: ymd(v.start_date), end_date: ymd(v.end_date), exam_type_id: v.exam_type_id || null })),
      classes: classes.filter((c) => seen(c.id, null)).map((c) => ({ id: c.id, label: classLabel(c), school_level: levelOfClass(c), streams: streams.filter((s) => s.class_level_id === c.id && seen(c.id, s.id)).map((s) => ({ id: s.id, name: s.name })) })),
      subjects: subjects.map((s) => ({ id: s.id, name: s.subject_name, code: s.subject_code || "", school_level: s.school_level })),
      // which subject is examined where: one entry per class (+ sub-class)
      offered: groups.filter((g) => seen(g.class_level_id, g.sub_class_level_id)).map((g) => ({ subject_id: g.subject_id, class_level_id: g.class_level_id, sub_class_level_id: g.sub_class_level_id })),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/exam?exam_year&exam_type_id&term_id&class_level_id&sub_class_level_id&subject_id
exports.list = async (req, res) => {
  try {
    const schoolId = schoolOf(req, false);
    const where = { school_id: schoolId };
    const q = req.query || {};
    if (q.exam_year) where.exam_year = Number(q.exam_year);
    for (const k of ["exam_type_id", "term_id", "class_level_id", "sub_class_level_id", "subject_id"]) if (q[k]) where[k] = isUuid(q[k]) ? q[k] : "00000000-0000-0000-0000-000000000000";
    let exams = await Exam.findAll({ where, order: [["exam_year", "DESC"], ["exam_date", "DESC"]], limit: 2000 });
    const access = await loadAccess(req);
    if (!access.admin && !access.staff) exams = exams.filter((x) => inScope(access, x.class_level_id, x.sub_class_level_id || null));
    res.json({ exams: await describe(schoolId, exams) });
  } catch (e) {
    sendError(res, e);
  }
};

// POST /api/exam
// { exam_type_id, term_id, exam_date, max_marks?, subject_id, class_level_ids: [],
//   sub_class_level_ids?: [] }   (no sub_class_level_ids = every sub-class that takes the subject)
exports.create = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const b = req.body || {};
    // the type of an exam is the exam on the school calendar it belongs to
    if (!b.event_id) throw fail(400, "Choose the exam from the school calendar", "EVENT_REQUIRED");
    const event = isUuid(b.event_id) && (await db.calendar_event.findOne({ where: { id: b.event_id, school_id: schoolId } }));
    if (!event || event.kind !== "EXAM") throw fail(400, "Choose an exam from the school calendar", "BAD_EVENT");
    const type = await typeForEvent(db, schoolId, event);
    const date = String(b.exam_date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw fail(400, "Choose the exam date", "BAD_DATE");
    const max = b.max_marks === undefined || b.max_marks === "" ? 100 : Number(b.max_marks);
    if (!Number.isInteger(max) || max < 1 || max > 500) throw fail(400, "Maximum marks must be a whole number from 1 to 500", "BAD_MAX");
    const term = isUuid(b.term_id) && (await db.term.findOne({ where: { id: b.term_id, school_id: schoolId } }));
    if (!term) throw fail(400, "Choose the term for these exams", "NO_TERM");
    if (termStatus(term) === "ENDED") throw fail(409, `${term.name} ${term.year} ended on ${ymd(term.end_date)}. You can no longer create exams in it.`, "TERM_OVER");
    if (date < ymd(term.start_date) || date > ymd(term.end_date)) throw fail(400, `The exam date must be inside ${term.name} (${ymd(term.start_date)} to ${ymd(term.end_date)})`, "DATE_OUTSIDE_TERM");
    if (date < ymd(event.start_date) || date > ymd(event.end_date)) throw fail(400, `The exam date must be one of the days of "${event.title}" (${ymd(event.start_date)} to ${ymd(event.end_date)})`, "DATE_OUTSIDE_EVENT");
    const year = term.year;
    const termId = term.id;
    const subject = isUuid(b.subject_id) && (await db.subject.findOne({ where: { id: b.subject_id, school_id: schoolId } }));
    if (!subject) throw fail(400, "Choose a subject from your school", "BAD_SUBJECT");
    if (bucketOf(subject.school_level) !== term.school_level) throw fail(400, `${subject.subject_name} is a ${subject.school_level} subject, but ${term.name} belongs to the ${term.school_level === "A-Level" ? "A-Level" : "Primary and O-Level"} calendar`, "WRONG_TERM_LEVEL");
    const classIds = Array.isArray(b.class_level_ids) ? [...new Set(b.class_level_ids)] : [];
    if (!classIds.length) throw fail(400, "Choose at least one class", "NO_CLASS");
    const classes = await db.class_level.findAll({ where: { id: classIds.filter(isUuid), school_id: schoolId } });
    if (classes.length !== classIds.length) throw fail(400, "Choose classes from your school", "BAD_CLASS");
    const streams = await db.sub_class_level.findAll({ where: { class_level_id: classes.map((c) => c.id) } });
    const offerings = await db.class_subject.findAll({ where: { subject_id: subject.id, class_level_id: classes.map((c) => c.id) } });
    let groups = buildGroups({ classes, streams, offerings, allocs: [], subjects: [subject] });
    if (Array.isArray(b.sub_class_level_ids) && b.sub_class_level_ids.length) {
      const want = new Set(b.sub_class_level_ids);
      const known = new Set(streams.map((s) => s.id));
      if ([...want].some((id) => !known.has(id))) throw fail(400, "Choose sub-classes of the chosen classes", "BAD_SUBCLASS");
      groups = groups.filter((g) => g.sub_class_level_id && want.has(g.sub_class_level_id));
    }
    if (!groups.length) throw fail(400, `${subject.subject_name} is not given to the chosen class or sub-class. Give it to the class first.`, "NOT_OFFERED");

    const existing = await Exam.findAll({ where: { school_id: schoolId, exam_type_id: type.id, exam_year: year, subject_id: subject.id, class_level_id: classes.map((c) => c.id) } });
    const same = (e, g) => e.class_level_id === g.class_level_id && (e.sub_class_level_id || null) === (g.sub_class_level_id || null) && (e.term_id || null) === termId;
    const fresh = groups.filter((g) => !existing.some((e) => same(e, g)));
    if (!fresh.length) throw fail(409, "These exams already exist", "ALREADY_EXISTS");
    await db.sequelize.transaction(async (t) => {
      for (const g of fresh) await Exam.create({ school_id: schoolId, exam_type_id: type.id, term_id: termId, event_id: event.id, exam_year: year, subject_id: subject.id, class_level_id: g.class_level_id, sub_class_level_id: g.sub_class_level_id || null, exam_date: date, max_marks: max }, { transaction: t });
    });
    res.status(201).json({ message: `${fresh.length} exam${fresh.length === 1 ? "" : "s"} created`, created: fresh.length, skipped: groups.length - fresh.length });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/exam/:id { exam_date?, max_marks? }   (the term is fixed once the exam exists)
exports.update = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const exam = await ownExam(req, schoolId);
    await assertTermOpen(exam);
    const b = req.body || {};
    const patch = {};
    if (b.exam_date !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.exam_date)) || Number.isNaN(Date.parse(b.exam_date))) throw fail(400, "Choose the exam date", "BAD_DATE");
      if (exam.term_id) {
        const tm = await db.term.findByPk(exam.term_id);
        if (tm && (b.exam_date < ymd(tm.start_date) || b.exam_date > ymd(tm.end_date))) throw fail(400, `The exam date must be inside ${tm.name} (${ymd(tm.start_date)} to ${ymd(tm.end_date)})`, "DATE_OUTSIDE_TERM");
      }
      if (exam.event_id) {
        const ev = await db.calendar_event.findByPk(exam.event_id);
        if (ev && (b.exam_date < ymd(ev.start_date) || b.exam_date > ymd(ev.end_date))) throw fail(400, `The exam date must be one of the days of "${ev.title}" (${ymd(ev.start_date)} to ${ymd(ev.end_date)})`, "DATE_OUTSIDE_EVENT");
      }
      patch.exam_date = b.exam_date;
    }
    let regrade = false;
    if (b.max_marks !== undefined) {
      const max = Number(b.max_marks);
      if (!Number.isInteger(max) || max < 1 || max > 500) throw fail(400, "Maximum marks must be a whole number from 1 to 500", "BAD_MAX");
      const over = await ExamResult.count({ where: { exam_id: exam.id, marks: { [db.Sequelize.Op.gt]: max } } });
      if (over) throw fail(409, `${over} student${over === 1 ? " has" : "s have"} more marks than ${max}. Correct them first.`, "MARKS_OVER_MAX");
      regrade = max !== exam.max_marks;
      patch.max_marks = max;
    }
    await db.sequelize.transaction(async (t) => {
      await exam.update(patch, { transaction: t });
      if (regrade) {
        const subject = await db.subject.findByPk(exam.subject_id);
        const ranges = await rangesFor(schoolId, subject.school_level);
        for (const r of await ExamResult.findAll({ where: { exam_id: exam.id }, transaction: t })) await r.update(markGrade(r.marks, exam.max_marks, ranges), { transaction: t });
      }
    });
    res.json({ message: "Exam updated" });
  } catch (e) {
    sendError(res, e);
  }
};

// DELETE /api/exam/:id?force=true
exports.remove = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const exam = await ownExam(req, schoolId);
    await assertTermOpen(exam);
    const n = await ExamResult.count({ where: { exam_id: exam.id } });
    if (n && String(req.query.force) !== "true") throw fail(409, `${n} student${n === 1 ? " has" : "s have"} marks in this exam. Deleting it removes those marks.`, "HAS_RESULTS", { results: n });
    await db.sequelize.transaction(async (t) => {
      await ExamResult.destroy({ where: { exam_id: exam.id }, transaction: t });
      await exam.destroy({ transaction: t });
    });
    res.json({ message: "Exam deleted" });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/exam/:id/marks
exports.getMarks = async (req, res) => {
  try {
    const schoolId = schoolOf(req, false);
    const exam = await ownExam(req, schoolId);
    const access = await loadAccess(req);
    if (!inScope(access, exam.class_level_id, exam.sub_class_level_id || null)) throw fail(404, "Exam not found", "NOT_FOUND");
    const [info] = await describe(schoolId, [exam]);
    const [roster, results] = await Promise.all([rosterOf(exam), ExamResult.findAll({ where: { exam_id: exam.id } })]);
    const by = Object.fromEntries(results.map((r) => [r.student_id, r]));
    // students who have a mark but left the class stay visible
    const extra = results.filter((r) => !roster.some((s) => s.student_id === r.student_id));
    let extraRows = [];
    if (extra.length) {
      const st = await db.student.findAll({ where: { id: extra.map((r) => r.student_id) } });
      const us = await db.user.findAll({ where: { id: st.map((s) => s.user_id) } });
      const U = Object.fromEntries(us.map((u) => [u.id, u]));
      extraRows = st.map((s) => ({ student_id: s.id, name: fullName(U[s.user_id]), admission_no: s.admission_no || "" }));
    }
    res.json({
      exam: info,
      students: [...roster, ...extraRows].map((s) => ({ ...s, marks: by[s.student_id] ? Number(by[s.student_id].marks) : null, grade: by[s.student_id] ? by[s.student_id].grade : null })),
    });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/exam/:id/marks { entries: [{ student_id, marks: number | null }] }   null clears the mark
exports.saveMarks = async (req, res) => {
  try {
    const schoolId = schoolOf(req, true);
    const exam = await ownExam(req, schoolId);
    // the admin, head and academic teachers enter any marks; another teacher only for the subject they teach
    const access = await loadAccess(req);
    if (!(access.admin || access.head || access.academic)) {
      const mine = access.teaches.some((t) => t.subject_id === exam.subject_id && t.class_level_id === exam.class_level_id && (!t.sub_class_level_id || t.sub_class_level_id === (exam.sub_class_level_id || null)));
      if (!mine) throw fail(403, "You can only enter marks for a subject you teach", "NOT_YOUR_SUBJECT");
    }
    await assertTermOpen(exam);
    const entries = Array.isArray(req.body && req.body.entries) ? req.body.entries : [];
    if (!entries.length) throw fail(400, "Nothing to save", "NOTHING_CHOSEN");
    if (entries.length > 1000) throw fail(400, "Too many students at once", "TOO_MANY");
    const roster = await rosterOf(exam);
    const existing = await ExamResult.findAll({ where: { exam_id: exam.id } });
    const allowed = new Set([...roster.map((s) => s.student_id), ...existing.map((r) => r.student_id)]);
    const subject = await db.subject.findByPk(exam.subject_id);
    const ranges = await rangesFor(schoolId, subject.school_level);
    const plan = [];
    for (const en of entries) {
      if (!allowed.has(en.student_id)) throw fail(400, "A student does not belong to this exam's class", "BAD_STUDENT");
      if (en.marks === null || en.marks === "" || en.marks === undefined) {
        plan.push({ student_id: en.student_id, clear: true });
        continue;
      }
      const m = Number(en.marks);
      if (!Number.isFinite(m) || m < 0 || m > exam.max_marks) throw fail(400, `Marks must be between 0 and ${exam.max_marks}`, "BAD_MARKS");
      plan.push({ student_id: en.student_id, marks: Math.round(m * 100) / 100 });
    }
    await db.sequelize.transaction(async (t) => {
      for (const p of plan) {
        const row = existing.find((r) => r.student_id === p.student_id);
        if (p.clear) {
          if (row) await row.destroy({ transaction: t });
        } else if (row) await row.update({ marks: p.marks, ...markGrade(p.marks, exam.max_marks, ranges) }, { transaction: t });
        else await ExamResult.create({ exam_id: exam.id, student_id: p.student_id, marks: p.marks, ...markGrade(p.marks, exam.max_marks, ranges) }, { transaction: t });
      }
    });
    res.json({ message: "Marks saved", saved: plan.length });
  } catch (e) {
    sendError(res, e);
  }
};
