// Builds the results table of one class for one kind of exam (type + year [+ term]):
// each student's mark per subject, total, average and position in the whole class and in
// their sub-class. Used by the Academic pages (class view, student report card).
const { Op } = require("sequelize");
const db = require("../models");
const { rankBy, summarise } = require("./ranking");
const { classLabel } = require("./subjectGroups");

const fullName = (u) => (u ? [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ") : "");

async function loadReport({ schoolId, classLevelId, examTypeId, year, termId }) {
  const cls = await db.class_level.findOne({ where: { id: classLevelId, school_id: schoolId } });
  if (!cls) return null;
  const type = await db.exam_type.findOne({ where: { id: examTypeId, school_id: schoolId } });
  if (!type) return null;
  const where = { school_id: schoolId, class_level_id: cls.id, exam_type_id: type.id, exam_year: year };
  if (termId) where.term_id = termId;
  const exams = await db.exam.findAll({ where });
  const subjects = exams.length ? await db.subject.findAll({ where: { id: [...new Set(exams.map((e) => e.subject_id))] }, order: [["subject_name", "ASC"]] }) : [];
  const results = exams.length ? await db.exam_result.findAll({ where: { exam_id: exams.map((e) => e.id) } }) : [];
  const streams = await db.sub_class_level.findAll({ where: { class_level_id: cls.id }, order: [["name", "ASC"]] });
  const streamName = Object.fromEntries(streams.map((s) => [s.id, s.name]));

  // who is in the class: current students plus anybody who has a result here
  const hist = await db.student_class_history.findAll({ where: { class_level_id: cls.id, status: "CURRENT" } });
  const ids = [...new Set([...hist.map((h) => h.student_id), ...results.map((r) => r.student_id)])];
  const students = ids.length ? await db.student.findAll({ where: { id: ids } }) : [];
  const users = students.length ? await db.user.findAll({ where: { id: students.map((s) => s.user_id), school_id: schoolId } }) : [];
  const userBy = Object.fromEntries(users.map((u) => [u.id, u]));
  const histBy = Object.fromEntries(hist.map((h) => [h.student_id, h]));
  const examBy = Object.fromEntries(exams.map((e) => [e.id, e]));

  const rows = students
    .filter((s) => userBy[s.user_id])
    .map((s) => {
      const mine = results.filter((r) => r.student_id === s.id);
      const marks = {};
      let subId = histBy[s.id] ? histBy[s.id].sub_class_level_id : null;
      for (const r of mine) {
        const e = examBy[r.exam_id];
        marks[e.subject_id] = { marks: Number(r.marks), grade: r.grade, points: r.points === null ? null : Number(r.points), max: e.max_marks, exam_id: e.id };
        if (!subId && e.sub_class_level_id) subId = e.sub_class_level_id;
      }
      const sum = summarise(Object.values(marks).map((m) => ({ marks: m.marks, max_marks: m.max })));
      const pts = Object.values(marks).map((m) => m.points).filter((p) => p !== null);
      return { student_id: s.id, user_id: s.user_id, name: fullName(userBy[s.user_id]), admission_no: s.admission_no || "", sub_class_level_id: subId || null, sub_class: subId ? streamName[subId] || null : null, marks, ...sum, points: pts.length ? pts.reduce((a, b) => a + b, 0) : null };
    });

  const rankClass = rankBy(rows, (r) => r.average);
  const classSize = rankClass.size;
  const sizeBySub = {};
  const rankSub = new Map();
  for (const sid of new Set(rows.map((r) => r.sub_class_level_id).filter(Boolean))) {
    const pool = rows.filter((r) => r.sub_class_level_id === sid);
    const rk = rankBy(pool, (r) => r.average);
    sizeBySub[sid] = rk.size;
    rk.forEach((v, k) => rankSub.set(k, v));
  }
  for (const r of rows) {
    r.rank_class = rankClass.get(r) || null;
    r.class_size = classSize;
    r.rank_sub = rankSub.get(r) || null;
    r.sub_size = r.sub_class_level_id ? sizeBySub[r.sub_class_level_id] || 0 : null;
  }
  rows.sort((a, b) => (a.rank_class || 1e9) - (b.rank_class || 1e9) || a.name.localeCompare(b.name));

  const term = termId ? await db.term.findOne({ where: { id: termId, school_id: schoolId } }) : null;
  return {
    class: { id: cls.id, label: classLabel(cls), streams: streams.map((s) => ({ id: s.id, name: s.name })) },
    exam_type: { id: type.id, name: type.name },
    year,
    term: term ? { id: term.id, name: term.name } : null,
    subjects: subjects.map((s) => ({ id: s.id, name: s.subject_name, code: s.subject_code || "" })),
    exams_count: exams.length,
    students: rows,
  };
}

module.exports = { loadReport, fullName };
