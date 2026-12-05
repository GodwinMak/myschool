const db = require("../../models");

const FinSetting = db.fin_school_setting;

// Cash is not accepted: parents pay by mobile money or into a bank account.
const ALL_METHODS = ["BANK", "MOBILE_MONEY"];
const OPERATORS = ["M-PESA", "TIGO PESA", "AIRTEL MONEY", "HALOPESA", "T-PESA", "AZAMPESA"];
const MAX_INSTALLMENTS = 12;
const DEFAULTS = { accepted_methods: ALL_METHODS, allow_partial_payments: true, installments: null, mobile_money_accounts: [], bank_accounts: [] };

const fail = (status, message, code) => {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
};

const list = (v) => (Array.isArray(v) ? v : typeof v === "string" ? (() => { try { const x = JSON.parse(v); return Array.isArray(x) ? x : []; } catch { return []; } })() : []);

// Used by the payment and structure controllers too: a school with no saved rules gets the defaults.
async function loadFinanceRules(schoolId, options = {}) {
  const row = await FinSetting.findOne({ where: { school_id: schoolId }, ...options });
  if (!row) return { ...DEFAULTS };
  const methods = list(row.accepted_methods).filter((m) => ALL_METHODS.includes(m));
  return {
    accepted_methods: methods.length ? methods : DEFAULTS.accepted_methods,
    allow_partial_payments: !!row.allow_partial_payments,
    installments: row.installments || null,
    mobile_money_accounts: list(row.mobile_money_accounts),
    bank_accounts: list(row.bank_accounts),
  };
}

const view = async (schoolId) => {
  const rules = await loadFinanceRules(schoolId);
  return { currency: "TZS", all_methods: ALL_METHODS, operators: OPERATORS, max_installments: MAX_INSTALLMENTS, ...rules };
};

const str = (v, min, max, what) => {
  const s = String(v ?? "").trim().replace(/\s+/g, " ");
  if (s.length < min || s.length > max) throw fail(400, `${what} must be ${min === 1 ? "filled in" : `at least ${min} characters`} (max ${max})`, "BAD_ACCOUNT");
  return s;
};

const cleanMobile = (rows) => {
  if (!Array.isArray(rows) || rows.length > 10) throw fail(400, "mobile_money_accounts must be a list of at most 10", "BAD_ACCOUNT");
  return rows.map((r) => {
    const operator = String(r?.operator ?? "").trim().toUpperCase();
    if (!OPERATORS.includes(operator)) throw fail(400, `Mobile money operator must be one of ${OPERATORS.join(", ")}`, "BAD_ACCOUNT");
    const number = String(r?.number ?? "").replace(/[\s-]/g, "");
    if (!/^\+?\d{5,15}$/.test(number)) throw fail(400, `${operator}: the number (pay / lipa number) must be 5 to 15 digits`, "BAD_ACCOUNT");
    return { operator, number, account_name: str(r?.account_name, 2, 100, `${operator}: account name`) };
  });
};

const cleanBanks = (rows) => {
  if (!Array.isArray(rows) || rows.length > 10) throw fail(400, "bank_accounts must be a list of at most 10", "BAD_ACCOUNT");
  return rows.map((r) => ({
    bank: str(r?.bank, 2, 60, "Bank name"),
    account_no: str(r?.account_no, 4, 40, "Account number"),
    account_name: str(r?.account_name, 2, 100, "Account name"),
    purpose: String(r?.purpose ?? "").trim().slice(0, 60),
  }));
};

const sendError = (res, e) => res.status(e.status || 500).json({ code: e.code, message: e.message });

// GET /api/finance/settings
exports.getSettings = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can view finance settings", "NO_SCHOOL");
    res.json(await view(schoolId));
  } catch (e) {
    sendError(res, e);
  }
};

// PUT /api/finance/settings { installments?, accepted_methods?, allow_partial_payments?, mobile_money_accounts?, bank_accounts? }
exports.updateSettings = async (req, res) => {
  try {
    const schoolId = req.user.school_id;
    if (!schoolId) throw fail(403, "Only a school admin can change finance settings", "NO_SCHOOL");
    const b = req.body || {};
    const keys = ["installments", "accepted_methods", "allow_partial_payments", "mobile_money_accounts", "bank_accounts"];
    if (!keys.some((k) => b[k] !== undefined)) throw fail(400, "Nothing to update");

    const updates = {};
    if (b.installments !== undefined) {
      const n = Number(b.installments);
      if (!Number.isInteger(n) || n < 1 || n > MAX_INSTALLMENTS) throw fail(400, `The number of instalments must be a whole number from 1 to ${MAX_INSTALLMENTS}`, "BAD_INSTALLMENTS");
      updates.installments = n;
    }
    if (b.accepted_methods !== undefined) {
      if (!Array.isArray(b.accepted_methods) || !b.accepted_methods.length || b.accepted_methods.some((m) => !ALL_METHODS.includes(m))) {
        throw fail(400, `accepted_methods must list at least one of ${ALL_METHODS.join(", ")}`);
      }
      updates.accepted_methods = ALL_METHODS.filter((m) => b.accepted_methods.includes(m)); // de-duplicated, stable order
    }
    if (b.allow_partial_payments !== undefined) {
      if (typeof b.allow_partial_payments !== "boolean") throw fail(400, "allow_partial_payments must be true or false");
      updates.allow_partial_payments = b.allow_partial_payments;
    }
    if (b.mobile_money_accounts !== undefined) updates.mobile_money_accounts = cleanMobile(b.mobile_money_accounts);
    if (b.bank_accounts !== undefined) updates.bank_accounts = cleanBanks(b.bank_accounts);

    // a method the school accepts must say where to pay
    const touches = ["accepted_methods", "mobile_money_accounts", "bank_accounts"].some((k) => updates[k] !== undefined);
    const next = { ...(await loadFinanceRules(schoolId)), ...updates };
    if (touches && next.accepted_methods.includes("MOBILE_MONEY") && !next.mobile_money_accounts.length) {
      throw fail(400, "Add the mobile money operator and number parents should pay to, or turn mobile money off", "MOBILE_ACCOUNT_REQUIRED");
    }
    if (touches && next.accepted_methods.includes("BANK") && !next.bank_accounts.length) {
      throw fail(400, "Add the bank account number and account name parents should pay into, or turn bank off", "BANK_ACCOUNT_REQUIRED");
    }

    const [row, created] = await FinSetting.findOrCreate({ where: { school_id: schoolId }, defaults: { ...DEFAULTS, ...updates } });
    if (!created) await row.update(updates);
    res.json(await view(schoolId));
  } catch (e) {
    sendError(res, e);
  }
};

exports.loadFinanceRules = loadFinanceRules;
exports.ALL_METHODS = ALL_METHODS;
