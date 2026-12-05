// What a student owes for an academic year, built from the school's fee structure, and how
// the payments received so far are spread over it. Money is handled in whole cents.

const ORD = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"];
const termName = (t) => `${ORD[t - 1] || `Term ${t}`} term`;
const cents = (n) => Math.round(Number(n || 0) * 100);

const parse = (v, fallback) => {
  if (v === null || v === undefined) return fallback;
  if (typeof v !== "string") return v;
  try { return JSON.parse(v); } catch { return fallback; }
};

// row of fin_fee_structures -> plain object
const readStructure = (row) =>
  row && {
    year: row.academic_year,
    installments: parse(row.installments, []),
    school_fees: parse(row.school_fees, {}),
    other_fees: parse(row.other_fees, []),
    boarding_fees: parse(row.boarding_fees, []),
  };

// cls = { id, level }, selected = { other_fee_ids, boarding_fee_ids } (the optional items this student takes)
// residence: DAY scholars pay no boarding fees; boarders pay the boarding fees that are not optional, plus the optional ones they take
function buildCharges(structure, cls, selected = {}, residence = "DAY") {
  const other = new Set(selected.other_fee_ids || []);
  const boarding = new Set(selected.boarding_fee_ids || []);
  const out = [];
  for (const f of structure.other_fees) {
    const amount = cents(f.amounts?.[cls.level]);
    if (!amount) continue;
    if (f.optional && !other.has(f.id)) continue;
    out.push({ key: `o:${f.id}`, kind: f.optional ? "OPTIONAL" : "OTHER", name: f.name, due_date: null, term: null, amount });
  }
  structure.installments.forEach((i, k) => {
    const amount = cents(structure.school_fees[cls.id]?.[k]);
    if (amount) out.push({ key: `i:${k}`, kind: "INSTALMENT", name: i.label, due_date: i.due_date || null, term: i.term || 1, amount });
  });
  for (const f of structure.boarding_fees) {
    if (residence !== "BOARDING") break;
    if (f.optional && !boarding.has(f.id)) continue;
    for (const [t, v] of Object.entries(f.amounts || {})) {
      const amount = cents(v);
      if (amount) out.push({ key: `b:${f.id}:${t}`, kind: f.optional ? "BOARDING_OPTIONAL" : "BOARDING", name: `${f.name} (${termName(Number(t))})`, due_date: null, term: Number(t), amount });
    }
  }
  // boarding charges follow the term order, the rest keep their order
  return out;
}

// Payments are applied to the charges in order: other fees, instalments, then boarding.
// A payment recorded "for" one charge (applies_to = charge key) goes to that charge first;
// whatever it cannot absorb, and every payment with no target, runs down the list in order.
// paid = a number of cents, or a list of { cents, applies_to }.
function allocate(charges, paid, today) {
  const list = Array.isArray(paid) ? paid : [{ cents: paid, applies_to: null }];
  const got = new Map(charges.map((c) => [c.key, 0]));
  let loose = 0;
  for (const p of list) {
    let left = Math.max(0, p.cents || 0);
    const c = p.applies_to ? charges.find((x) => x.key === p.applies_to) : null;
    if (c) {
      const take = Math.min(left, c.amount - got.get(c.key));
      got.set(c.key, got.get(c.key) + take);
      left -= take;
    }
    loose += left;
  }
  return charges.map((c) => {
    const take = Math.min(c.amount - got.get(c.key), loose);
    loose -= take;
    const paid = got.get(c.key) + take;
    const balance = c.amount - paid;
    const status = balance === 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID";
    return { ...c, paid, balance, status, overdue: balance > 0 && !!c.due_date && c.due_date < today };
  });
}

const summary = (allocated) => {
  const total = allocated.reduce((a, c) => a + c.amount, 0);
  const paid = allocated.reduce((a, c) => a + c.paid, 0);
  const balance = total - paid;
  const status = total === 0 ? "NO_FEES" : balance === 0 ? "PAID" : paid === 0 ? "UNPAID" : "PARTIAL";
  return { total, paid, balance, status, overdue: allocated.some((c) => c.overdue) };
};

const eatToday = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const money = (c) => (c / 100).toFixed(2);

module.exports = { buildCharges, allocate, summary, readStructure, parse, eatToday, money, cents, termName };
