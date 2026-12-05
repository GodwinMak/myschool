// Pure helpers. Rank 1 is the best; students with the same score share a rank and the next
// rank is skipped (1, 2, 2, 4). `score` null/undefined = no rank.
const rankBy = (items, scoreOf) => {
  const scored = items.map((it) => ({ it, s: scoreOf(it) })).filter((x) => x.s !== null && x.s !== undefined && !Number.isNaN(Number(x.s)));
  scored.sort((a, b) => Number(b.s) - Number(a.s));
  const out = new Map();
  let rank = 0;
  scored.forEach((x, i) => {
    if (i === 0 || Number(x.s) !== Number(scored[i - 1].s)) rank = i + 1;
    out.set(x.it, rank);
  });
  return out;
};

// Marks are compared as percentages of each exam's maximum so exams out of 50 and 100 mix fairly.
const summarise = (rows) => {
  const done = rows.filter((r) => r.marks !== null && r.marks !== undefined);
  const total = done.reduce((a, r) => a + Number(r.marks), 0);
  const pct = done.length ? done.reduce((a, r) => a + (Number(r.marks) / Number(r.max_marks || 100)) * 100, 0) / done.length : null;
  return { subjects: done.length, total: Math.round(total * 100) / 100, average: pct === null ? null : Math.round(pct * 100) / 100 };
};

module.exports = { rankBy, summarise };
