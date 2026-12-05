const db = require("../../models");
const { Op } = require("sequelize");

const FeePayment = db.fee_payment;
const ClassLevelFees = db.class_level_fees;
const Student = db.student;
const User = db.user;
const ClassLevel = db.class_level;
const Parent = db.parent;
const StudentFeeAccount = db.student_fee_account;

const { loadFinanceRules } = require("./Settings");
const { buildCharges, allocate, eatToday, parse } = require("../../utils/feeStatement");
const { _internal: sf } = require("./StudentFees");
const { classOf, loadStructure, asYear } = sf;

// Cash is no longer accepted (old CASH payments stay in the history).
const PAYMENT_METHODS = ["MOBILE_MONEY", "BANK"];

// ---- money helpers -------------------------------------------------------
// MySQL returns DECIMAL as a string and JS floats drift (0.1 + 0.2). All math is done
// in whole cents (integers) and converted back to a fixed 2-decimal string for storage.
const toCents = (value) => {
  const str = String(value ?? "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(str)) return null; // positive, max 2 decimals
  const [whole, frac = ""] = str.split(".");
  return Number(whole) * 100 + Number((frac + "00").slice(0, 2));
};
const dbToCents = (value) => toCents(Number(value || 0).toFixed(2)) ?? 0;
const fromCents = (cents) => (cents / 100).toFixed(2);

const fail = (status, message, code) => {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  return err;
};
const sendError = (res, error) =>
  res.status(error.status || 500).json({ code: error.code, message: error.message, error: error.message });

// A student belongs to a school through their user row.
const findStudentInSchool = (studentId, schoolId, options = {}) =>
  Student.findOne({
    where: { id: studentId },
    include: [{ model: User, required: true, attributes: ["id", "school_id"], where: { school_id: schoolId } }],
    ...options,
  });

// ---- payments ------------------------------------------------------------
// POST /payments { student_id, year?, amount_paid, payment_method, channel?, reference_no, payment_date? }
// What the student owes comes from the fee structure of the year (class fees + the optional items they take).
exports.createFeePayment = async (req, res) => {
  try {
    const { student_id, amount_paid, payment_method, reference_no, payment_date } = req.body;
    const year = asYear(req.body.year);

    const cents = toCents(amount_paid);
    if (!cents || cents <= 0) throw fail(400, "amount_paid must be a positive amount with at most 2 decimals");
    if (!PAYMENT_METHODS.includes(payment_method)) throw fail(400, `payment_method must be one of ${PAYMENT_METHODS.join(", ")}`);
    const ref = reference_no ? String(reference_no).trim() : null;
    if (!ref) throw fail(400, "reference_no is required for MOBILE_MONEY and BANK payments");
    const channel = req.body.channel ? String(req.body.channel).trim().slice(0, 120) : null;
    let when = new Date();
    if (payment_date) {
      when = new Date(payment_date);
      if (Number.isNaN(when.getTime())) throw fail(400, "payment_date is not a valid date");
      if (when.getTime() > Date.now() + 24 * 3600e3) throw fail(400, "payment_date cannot be in the future", "FUTURE_DATE");
    }

    const student = await Student.findOne({ where: { id: student_id, school_id: req.user.school_id } });
    if (!student) throw fail(404, "Student not found");

    // The school's own rules (Settings > Financial configuration).
    const rules = await loadFinanceRules(req.user.school_id);
    if (!rules.accepted_methods.includes(payment_method)) {
      throw fail(400, `This school does not accept ${payment_method} payments`, "METHOD_NOT_ACCEPTED");
    }
    const cls = (await classOf([student.id], year, req.user.school_id))[student.id];
    if (!cls) throw fail(409, "This student is not in a class for that year", "NO_CLASS");
    const structure = await loadStructure(req.user.school_id, year);
    if (!structure) throw fail(409, `There is no fee structure for ${year}. Set it up in Finances first.`, "NO_STRUCTURE");

    const result = await db.sequelize.transaction(async (t) => {
      let account = await StudentFeeAccount.findOne({ where: { student_id, academic_year: year }, transaction: t, lock: t.LOCK.UPDATE });
      if (!account) {
        account = await StudentFeeAccount.create(
          { student_id, academic_year: year, class_level_id: cls.id, total_amount: "0.00", paid_amount: "0.00", balance: "0.00", optional_items: {} },
          { transaction: t }
        );
      }
      const prior = await FeePayment.findAll({ where: { student_fee_account_id: account.id }, transaction: t });
      const priorCents = prior.reduce((a, p) => a + dbToCents(p.amount_paid), 0);
      const charges = buildCharges(structure, cls, parse(account.optional_items, {}) || {}, student.residence || "DAY");
      const totalCents = charges.reduce((a, c) => a + c.amount, 0);
      if (!totalCents) throw fail(409, "This student has no fees to pay for that year", "NO_FEES");
      const balanceCents = totalCents - priorCents;
      if (balanceCents <= 0) throw fail(400, "Fee is already fully paid", "FULLY_PAID");
      if (cents > balanceCents) throw fail(400, "Payment amount exceeds remaining balance", "OVERPAYMENT");
      if (!rules.allow_partial_payments && cents !== balanceCents) {
        throw fail(400, "This school requires the full remaining balance to be paid at once", "FULL_PAYMENT_REQUIRED");
      }

      // Same mobile-money/bank reference must not be recorded twice.
      const duplicate = await FeePayment.findOne({ where: { reference_no: ref }, transaction: t });
      if (duplicate) throw fail(409, "A payment with this reference_no already exists", "DUPLICATE_REFERENCE");

      let appliesTo = req.body.applies_to ? String(req.body.applies_to) : null;
      if (appliesTo) {
        const before = allocate(charges, prior.map((p) => ({ cents: dbToCents(p.amount_paid), applies_to: p.applies_to || null })), eatToday());
        const target = before.find((c) => c.key === appliesTo);
        if (!target) throw fail(400, "That fee item is not on this student's statement", "BAD_ITEM");
        if (target.balance <= 0) throw fail(400, `${target.name} is already fully paid`, "ITEM_PAID");
        if (cents > target.balance) throw fail(400, `The amount is more than what is left on ${target.name}`, "ITEM_OVERPAYMENT");
      }
      const feePayment = await FeePayment.create(
        { student_fee_account_id: account.id, amount_paid: fromCents(cents), payment_method, channel, applies_to: appliesTo, reference_no: ref, payment_date: when },
        { transaction: t }
      );
      await account.update(
        { total_amount: fromCents(totalCents), paid_amount: fromCents(priorCents + cents), balance: fromCents(balanceCents - cents) },
        { transaction: t }
      );
      return { feePayment, account };
    });

    res.status(201).json({ message: "Fee payment created successfully", ...result });
  } catch (error) {
    sendError(res, error);
  }
};

// Loads a payment only if it belongs to the caller's school.
const loadPaymentInSchool = async (id, schoolId, t) =>
  FeePayment.findOne({
    where: { id },
    transaction: t,
    include: [
      {
        model: StudentFeeAccount,
        as: "account",
        required: true,
        include: [
          {
            model: Student,
            as: "student",
            required: true,
            include: [{ model: User, required: true, attributes: ["id", "school_id"], where: { school_id: schoolId } }],
          },
        ],
      },
    ],
  });

exports.getFeePaymentById = async (req, res) => {
  try {
    const feePayment = await loadPaymentInSchool(req.params.id, req.user.school_id);
    if (!feePayment) throw fail(404, "Fee payment not found");
    res.status(200).json(feePayment);
  } catch (error) {
    sendError(res, error);
  }
};

// Only descriptive fields can change. Changing the amount would silently desync the
// account balance, so a wrong amount is fixed by deleting the payment and re-recording it.
exports.updateFeePayment = async (req, res) => {
  try {
    const feePayment = await loadPaymentInSchool(req.params.id, req.user.school_id);
    if (!feePayment) throw fail(404, "Fee payment not found");

    if ("amount_paid" in req.body) {
      throw fail(400, "amount_paid cannot be edited. Delete this payment and record a new one.", "AMOUNT_LOCKED");
    }
    const updates = {};
    if (req.body.payment_method !== undefined) {
      if (!PAYMENT_METHODS.includes(req.body.payment_method)) throw fail(400, "Invalid payment_method");
      if (req.body.payment_method !== feePayment.payment_method) {
        const rules = await loadFinanceRules(req.user.school_id);
        if (!rules.accepted_methods.includes(req.body.payment_method)) {
          throw fail(400, `This school does not accept ${req.body.payment_method} payments`, "METHOD_NOT_ACCEPTED");
        }
      }
      updates.payment_method = req.body.payment_method;
    }
    if (req.body.reference_no !== undefined) updates.reference_no = req.body.reference_no || null;
    if (req.body.payment_date !== undefined) updates.payment_date = req.body.payment_date;

    await feePayment.update(updates);
    res.status(200).json(feePayment);
  } catch (error) {
    sendError(res, error);
  }
};

// Deleting a payment gives the money back to the balance, in one transaction.
exports.deleteFeePayment = async (req, res) => {
  try {
    await db.sequelize.transaction(async (t) => {
      const feePayment = await loadPaymentInSchool(req.params.id, req.user.school_id, t);
      if (!feePayment) throw fail(404, "Fee payment not found");

      const account = await StudentFeeAccount.findOne({
        where: { id: feePayment.student_fee_account_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      const cents = dbToCents(feePayment.amount_paid);
      account.paid_amount = fromCents(Math.max(0, dbToCents(account.paid_amount) - cents));
      account.balance = fromCents(dbToCents(account.balance) + cents);
      await account.save({ transaction: t });
      await feePayment.destroy({ transaction: t });
    });
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
};

module.exports._internal = { toCents, dbToCents, fromCents };
