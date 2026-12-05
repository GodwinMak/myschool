const db = require("../models");

const fail = (status, message, code, extra = {}) => Object.assign(new Error(message), { status, code, extra });

// Tables from modules that may not exist in every install: skipped when absent.
let tableNames = null;
async function rawDelete(table, column, id, t) {
  const qi = db.sequelize.getQueryInterface();
  if (!tableNames) tableNames = (await qi.showAllTables()).map((x) => (typeof x === "string" ? x : x.tableName || x.name));
  if (!tableNames.includes(table)) return;
  await db.sequelize.query(`DELETE FROM \`${table}\` WHERE \`${column}\` = ?`, { replacements: [id], transaction: t });
}

// Delete a user together with the records that only exist because of them
// (teacher roles, subject allocations, duty weeks, chat membership, tokens, student fee account without payments...).
// Refuses, with a clear reason, when real history would be lost: a parent who still has children,
// a student with fee payments, or a teacher/student that other records still depend on.
async function deleteUserDeep(user) {
  const { sequelize } = db;
  return sequelize.transaction(async (t) => {
    const opt = { transaction: t };
    const uid = user.id;

    const teachers = await db.teacher.findAll({ where: { user_id: uid }, ...opt });
    const parents = await db.parent.findAll({ where: { user_id: uid }, ...opt });
    const students = await db.student.findAll({ where: { user_id: uid }, ...opt });

    for (const p of parents) {
      const kids = await db.student.count({ where: { parent_id: p.id }, ...opt });
      if (kids) throw fail(409, `This parent still has ${kids} linked student${kids === 1 ? "" : "s"}. Open the parent's edit page and unlink them first.`, "PARENT_HAS_CHILDREN");
    }

    for (const s of students) {
      const accounts = await db.student_fee_account.findAll({ where: { student_id: s.id }, ...opt });
      for (const a of accounts) {
        const paid = await db.fee_payment.count({ where: { student_fee_account_id: a.id }, ...opt });
        if (paid) throw fail(409, "This student has fee payments on record, so the account cannot be deleted. Deactivate it instead.", "STUDENT_HAS_PAYMENTS");
      }
      await db.student_fee_account.destroy({ where: { student_id: s.id }, ...opt });
      await db.student_class_history.destroy({ where: { student_id: s.id }, ...opt });
      await s.destroy(opt);
    }

    for (const th of teachers) {
      await db.teacher_role.destroy({ where: { teacher_id: th.id }, ...opt });
      await db.subject_class_level.destroy({ where: { teacher_id: th.id }, ...opt });
      await rawDelete("evt_on_duty_week", "teacher_id", th.id, t);
      await th.destroy(opt);
    }
    for (const p of parents) await p.destroy(opt);

    await db.admin.destroy({ where: { user_id: uid }, ...opt });
    await db.token.destroy({ where: { user_id: uid }, ...opt });
    await rawDelete("chat_chat_participants", "user_id", uid, t);
    await rawDelete("chat_chat_messages", "sender_id", uid, t);

    await user.destroy(opt);
  });
}

module.exports = { deleteUserDeep };
