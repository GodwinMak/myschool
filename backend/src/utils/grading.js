// Pure helpers: no database, easy to test. `ranges` are rows of res_school_grade_formats
// ({ grade, start_value, end_value, points }), so the same code serves NECTA presets and
// any custom scale a school defines.

const gradeFor = (score, ranges) => {
  if (score === null || score === undefined || Number.isNaN(Number(score))) return null;
  const mark = Math.round(Number(score)); // ranges are whole-number bands
  return (
    ranges.find((r) => mark >= Number(r.start_value) && mark <= Number(r.end_value)) || null
  );
};

// points: array of subject points. Uses the best (lowest) `subjects` values.
// Returns null when the scale has no division rules (custom scales, PSLE) or too few subjects.
const divisionFor = (points, divisionRule) => {
  if (!divisionRule) return null;
  const clean = points.filter((p) => p !== null && p !== undefined).map(Number);
  if (clean.length < divisionRule.subjects) return { division: null, total: null, reason: "NOT_ENOUGH_SUBJECTS" };
  const best = [...clean].sort((a, b) => a - b).slice(0, divisionRule.subjects);
  const total = best.reduce((a, b) => a + b, 0);
  const hit = divisionRule.ranges.find((d) => total >= d.min && total <= d.max);
  return { division: hit ? hit.division : null, total };
};

module.exports = { gradeFor, divisionFor };
