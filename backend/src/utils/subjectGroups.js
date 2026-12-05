// A "teaching group" is one subject taught to one class (not split) or to one sub-class of a
// split class. Built from what each class takes (res_class_subjects) and who teaches it
// (res_subject_class_levels). A teacher saved for the whole class covers every sub-class that
// has no teacher of its own.
const classLabel = (c) => `${c.prefix === "FORM" ? "Form" : "Grade"} ${c.level_number}`;
const levelOfClass = (c) => (c.prefix !== "FORM" ? "PRIMARY" : c.level_number <= 4 ? "O-Level" : "A-Level");

function buildGroups({ classes, streams, offerings, allocs, subjects }) {
  const subjectBy = Object.fromEntries(subjects.map((s) => [s.id, s]));
  const classBy = Object.fromEntries(classes.map((c) => [c.id, c]));
  const streamsOf = (cid) => streams.filter((s) => s.class_level_id === cid).sort((a, b) => a.name.localeCompare(b.name));
  const out = [];
  const keys = new Set(offerings.map((o) => `${o.subject_id}|${o.class_level_id}`));
  for (const key of keys) {
    const [subject_id, class_level_id] = key.split("|");
    const subject = subjectBy[subject_id];
    const cls = classBy[class_level_id];
    if (!subject || !cls) continue;
    const mine = offerings.filter((o) => o.subject_id === subject_id && o.class_level_id === class_level_id);
    const subs = streamsOf(class_level_id);
    const whole = mine.some((o) => !o.sub_class_level_id);
    const targets = whole ? (subs.length ? subs.map((s) => ({ id: s.id, name: s.name })) : [{ id: null, name: null }]) : mine.map((o) => subs.find((s) => s.id === o.sub_class_level_id)).filter(Boolean).map((s) => ({ id: s.id, name: s.name }));
    const wholeAlloc = allocs.find((a) => a.subject_id === subject_id && a.class_level_id === class_level_id && !a.sub_class_level_id);
    for (const t of targets) {
      const own = t.id ? allocs.find((a) => a.subject_id === subject_id && a.class_level_id === class_level_id && a.sub_class_level_id === t.id) : wholeAlloc;
      const alloc = own || (t.id && whole ? wholeAlloc : null);
      out.push({ subject_id, class_level_id, sub_class_level_id: t.id, subject: subject.subject_name, code: subject.subject_code || "", school_level: subject.school_level, class_label: classLabel(cls), sub_class: t.name, teacher_id: alloc ? alloc.teacher_id : null, inherited: !own && !!alloc });
    }
  }
  return out;
}

module.exports = { buildGroups, classLabel, levelOfClass };
