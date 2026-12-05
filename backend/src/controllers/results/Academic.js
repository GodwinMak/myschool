// Read-only academic views built from exam results: a class (or one sub-class) with ranking,
// and one student's report card. School admins and teachers can read them.
const db = require("../../models");
const { loadReport, fullName } = require("../../utils/examReport");
const { classLabel, levelOfClass } = require("../../utils/subjectGroups");
const { gradeFor } = require("../../utils/grading");
const { loadAccess, inScope } = require("../../utils/teacherAccess");

const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.status ? e.message : "Something went wrong", ...(e.status ? {} : { error: e.message }) });
const schoolOf = (req) => {
  const id = req.user && req.user.school_id;
  if (!id || !["ADMIN", "TEACHER"].includes(req.user.role)) throw fail(403, "Only school staff can see results", "FORBIDDEN_ROLE");
  return id;
};

// Short standard remark for a mark (percent of the maximum). Not a teacher's own words.
const remarkFor = (pct) => (pct >= 80 ? "Excellent performance." : pct >= 70 ? "Very good work." : pct >= 60 ? "Good effort." : pct >= 45 ? "Fair. Can do better." : pct >= 30 ? "Needs more effort." : "Needs urgent support.");
const nameOfTeacher = async (teacherId) => {
  const t = teacherId && (await db.teacher.findByPk(teacherId));
  const u = t && (await db.user.findByPk(t.user_id));
  return u ? fullName(u) : null;
};
// where a student sits now (one CURRENT row)
const currentPlace = (studentId) => db.student_class_history.findOne({ where: { student_id: studentId, status: "CURRENT" } });
// may this user read this student's results? (admin and head / academic / discipline: any student;
// another teacher: only students of their own classes)
const mayRead = async (access, studentId) => {
  if (access.admin || access.staff) return true;
  const h = await currentPlace(studentId);
  return !!h && inScope(access, h.class_level_id, h.sub_class_level_id || null);
};
// class teacher of this student? (whole class, or the student's sub-class)
const isClassTeacherOf = async (access, studentId) => {
  const h = await currentPlace(studentId);
  return !!h && access.class_teacher_of.some((r) => r.class_level_id === h.class_level_id && (!r.sub_class_level_id || r.sub_class_level_id === (h.sub_class_level_id || null)));
};
const isUuid = (v) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

// GET /api/academic/results?class_level_id&exam_type_id&exam_year[&term_id][&sub_class_level_id]
exports.classResults = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const q = req.query || {};
    const year = Number(q.exam_year);
    if (!isUuid(q.class_level_id) || !isUuid(q.exam_type_id) || !Number.isInteger(year)) throw fail(400, "Choose a class, an exam type and a year", "BAD_FILTER");
    const report = await loadReport({ schoolId, classLevelId: q.class_level_id, examTypeId: q.exam_type_id, year, termId: isUuid(q.term_id) ? q.term_id : null });
    if (!report) throw fail(404, "Class or exam type not found", "NOT_FOUND");
    const access = await loadAccess(req);
    if (!inScope(access, q.class_level_id, q.sub_class_level_id || null)) throw fail(404, "Class or exam type not found", "NOT_FOUND");
    report.students = report.students.filter((s) => inScope(access, q.class_level_id, s.sub_class_level_id || null));
    let sub = null;
    if (q.sub_class_level_id) {
      sub = report.class.streams.find((s) => s.id === q.sub_class_level_id);
      if (!sub) throw fail(404, "Sub-class not found", "NOT_FOUND");
      report.students = report.students.filter((s) => s.sub_class_level_id === sub.id).sort((a, b) => (a.rank_sub || 1e9) - (b.rank_sub || 1e9) || a.name.localeCompare(b.name));
    }
    res.json({ ...report, sub_class: sub });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/academic/student/:id[?exam_year=]: every kind of exam the student has marks in
exports.studentReport = async (req, res) => {
  try {
    // staff read any student they are allowed to; a parent reads only their own child
    const schoolId = req.user && req.user.role === "PARENT" && req.user.school_id ? req.user.school_id : schoolOf(req);
    if (!isUuid(req.params.id)) throw fail(404, "Student not found", "NOT_FOUND");
    const student = await db.student.findByPk(req.params.id);
    const user = student && (await db.user.findOne({ where: { id: student.user_id, school_id: schoolId } }));
    if (!user) throw fail(404, "Student not found", "NOT_FOUND");
    const isParent = req.user.role === "PARENT";
    if (isParent && !(await require("../registration/ParentPortal").ownsStudent(req, student.id))) throw fail(404, "Student not found", "NOT_FOUND");
    const access = isParent ? null : await loadAccess(req);
    if (!isParent && !(await mayRead(access, student.id))) throw fail(404, "Student not found", "NOT_FOUND");
    const results = await db.exam_result.findAll({ where: { student_id: student.id } });
    const exams = results.length ? await db.exam.findAll({ where: { id: results.map((r) => r.exam_id), school_id: schoolId } }) : [];
    const wantYear = req.query.exam_year ? Number(req.query.exam_year) : null;
    const keys = new Map();
    const latest = {}; // last exam day of each report, used to put the newest first
    for (const e of exams) {
      if (wantYear && e.exam_year !== wantYear) continue;
      const k = `${e.class_level_id}|${e.exam_type_id}|${e.exam_year}|${e.term_id || ""}`;
      const day = e.exam_date ? String(e.exam_date).slice(0, 10) : "";
      latest[k] = latest[k] && latest[k] > day ? latest[k] : day;
      keys.set(k, e);
    }
    const reports = [];
    for (const e of keys.values()) {
      const rep = await loadReport({ schoolId, classLevelId: e.class_level_id, examTypeId: e.exam_type_id, year: e.exam_year, termId: e.term_id });
      const me = rep && rep.students.find((s) => s.student_id === student.id);
      if (!me) continue;
      const clsRow = await db.class_level.findByPk(e.class_level_id);
      const ranges = clsRow ? await db.school_grade_format.findAll({ where: { school_id: schoolId, school_level: levelOfClass(clsRow) } }) : [];
      const overall = me.average === null ? null : gradeFor(me.average, ranges.map((r) => r.get()));
      const roles = await db.teacher_role.findAll({ where: { role: "CLASS_TEACHER", class_level_id: e.class_level_id } });
      const roleOf = roles.find((r) => me.sub_class_level_id && r.sub_class_level_id === me.sub_class_level_id) || roles.find((r) => !r.sub_class_level_id);
      const note = await db.report_comment.findOne({ where: { student_id: student.id, exam_type_id: e.exam_type_id, exam_year: e.exam_year, term_id: e.term_id || null } });
      reports.push({
        last_exam_date: latest[`${e.class_level_id}|${e.exam_type_id}|${e.exam_year}|${e.term_id || ""}`] || null,
        class_teacher_comment: note ? note.class_teacher_comment : null,
        head_teacher_comment: note ? note.head_teacher_comment : null,
        term_id: e.term_id || null,
        class_teacher: roleOf ? await nameOfTeacher(roleOf.teacher_id) : null,
        overall_grade: overall ? overall.grade : null,
        total_max: rep.subjects.filter((x) => me.marks[x.id]).reduce((a, x) => a + me.marks[x.id].max, 0),
        exam_type: rep.exam_type.name,
        exam_type_id: rep.exam_type.id,
        year: rep.year,
        term: rep.term ? rep.term.name : null,
        class_label: rep.class.label,
        sub_class: me.sub_class,
        rows: rep.subjects.filter((s) => me.marks[s.id]).map((s) => ({ subject: s.name, code: s.code, marks: me.marks[s.id].marks, max: me.marks[s.id].max, grade: me.marks[s.id].grade, percent: Math.round((me.marks[s.id].marks / me.marks[s.id].max) * 1000) / 10, remark: remarkFor((me.marks[s.id].marks / me.marks[s.id].max) * 100) })),
        total: me.total,
        average: me.average,
        subjects: me.subjects,
        points: me.points,
        rank_class: me.rank_class,
        class_size: me.class_size,
        rank_sub: me.rank_sub,
        sub_size: me.sub_size,
      });
    }
    // newest first: by year, then by the date of the last exam of the report
    reports.sort((a, b) => b.year - a.year || String(b.last_exam_date || "").localeCompare(String(a.last_exam_date || "")) || String(b.term || "").localeCompare(String(a.term || "")) || a.exam_type.localeCompare(b.exam_type));
    const school = await db.school.findByPk(schoolId);
    // head teacher of THIS school (roles carry no school id, so go through the teacher's account)
    let head = null;
    const heads = await db.teacher_role.findAll({ where: { role: "HEAD_TEACHER" } });
    for (const h of heads) {
      const name = await (async () => {
        const ht = await db.teacher.findByPk(h.teacher_id);
        const hu = ht && (await db.user.findOne({ where: { id: ht.user_id, school_id: schoolId } }));
        return hu ? fullName(hu) : null;
      })();
      if (name) {
        head = name;
        break;
      }
    }
    res.json({
      student: { id: student.id, name: fullName(user), admission_no: student.admission_no || "" },
      school: school ? school.school_name : "",
      school_address: school ? [school.district, school.region, school.country].filter(Boolean).join(", ") : "",
      head_teacher: head,
      can_comment: isParent ? { class_teacher: false, head_teacher: false } : {
        class_teacher: access.admin || access.head || access.academic || (await isClassTeacherOf(access, student.id)),
        head_teacher: access.admin || access.head,
      },
      reports,
    });
  } catch (e) {
    sendError(res, e);
  }
};

// GET /api/academic/students?search= : find a student to open their report card
exports.findStudents = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const q = String(req.query.search || "").trim().toLowerCase();
    if (q.length < 2) return res.json({ students: [] });
    const users = await db.user.findAll({ where: { school_id: schoolId, role: "STUDENT" }, limit: 5000 });
    const hit = users.filter((u) => fullName(u).toLowerCase().includes(q));
    const students = hit.length ? await db.student.findAll({ where: { user_id: hit.map((u) => u.id) } }) : [];
    const byUser = Object.fromEntries(hit.map((u) => [u.id, u]));
    const all = students.map((s) => ({ id: s.id, name: fullName(byUser[s.user_id]), admission_no: s.admission_no || "" }));
    // also match admission numbers
    const adm = await db.student.findAll({ where: { admission_no: { [db.Sequelize.Op.like]: `%${q}%` } }, limit: 50 });
    if (adm.length) {
      const us = await db.user.findAll({ where: { id: adm.map((s) => s.user_id), school_id: schoolId } });
      const U = Object.fromEntries(us.map((u) => [u.id, u]));
      for (const s of adm) if (U[s.user_id] && !all.some((x) => x.id === s.id)) all.push({ id: s.id, name: fullName(U[s.user_id]), admission_no: s.admission_no || "" });
    }
    const access = await loadAccess(req);
    const allowed = [];
    for (const x of all) if (await mayRead(access, x.id)) allowed.push(x);
    res.json({ students: allowed.sort((a, b) => a.name.localeCompare(b.name)).slice(0, 30) });
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/academic/comment { student_id, exam_type_id, exam_year, term_id?, class_teacher_comment?, head_teacher_comment? }
// The class teacher of the student (and the admin, head and academic teachers) write the class
// teacher's comment; the head teacher (and the admin) write the head teacher's.
exports.saveComment = async (req, res) => {
  try {
    const schoolId = schoolOf(req);
    const b = req.body || {};
    if (!isUuid(b.student_id) || !isUuid(b.exam_type_id) || !Number.isInteger(Number(b.exam_year))) throw fail(400, "Choose a student, an exam type and a year", "BAD_FILTER");
    const student = await db.student.findByPk(b.student_id);
    const user = student && (await db.user.findOne({ where: { id: student.user_id, school_id: schoolId } }));
    if (!user) throw fail(404, "Student not found", "NOT_FOUND");
    const access = await loadAccess(req);
    const clean = (v) => { const t = String(v ?? "").trim(); if (t.length > 600) throw fail(400, "A comment can have at most 600 characters", "TOO_LONG"); return t || null; };
    const patch = {};
    if (b.class_teacher_comment !== undefined) {
      if (!(access.admin || access.head || access.academic || (await isClassTeacherOf(access, student.id)))) throw fail(403, "Only the class teacher can comment on this report", "FORBIDDEN_ROLE");
      patch.class_teacher_comment = clean(b.class_teacher_comment);
    }
    if (b.head_teacher_comment !== undefined) {
      if (!(access.admin || access.head)) throw fail(403, "Only the head teacher can write the head teacher's comment", "FORBIDDEN_ROLE");
      patch.head_teacher_comment = clean(b.head_teacher_comment);
    }
    if (!Object.keys(patch).length) throw fail(400, "Nothing to save", "NOTHING_CHOSEN");
    const key = { school_id: schoolId, student_id: student.id, exam_type_id: b.exam_type_id, exam_year: Number(b.exam_year), term_id: isUuid(b.term_id) ? b.term_id : null };
    const row = await db.report_comment.findOne({ where: key });
    if (row) await row.update({ ...patch, updated_by: req.user.id });
    else await db.report_comment.create({ ...key, ...patch, updated_by: req.user.id });
    res.json({ message: "Comment saved", ...patch });
  } catch (e) {
    sendError(res, e);
  }
};
