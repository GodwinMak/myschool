// The type of an exam is the exam on the school calendar it belongs to ("Mid-term one examinations").
// Each calendar exam event has one exam type of the same name; it is made the first time it is needed.
const { Op, fn, col, where } = require("sequelize");

async function typeForEvent(db, schoolId, event, transaction) {
  const name = String(event.title).trim().slice(0, 60);
  if (event.exam_type_id) {
    const cur = await db.exam_type.findOne({ where: { id: event.exam_type_id, school_id: schoolId }, transaction });
    if (cur && cur.name === name) return cur;
  }
  let type = await db.exam_type.findOne({ where: { school_id: schoolId, [Op.and]: [where(fn("lower", col("name")), name.toLowerCase())] }, transaction });
  if (!type) type = await db.exam_type.create({ school_id: schoolId, name, is_default: false }, { transaction });
  return type;
}

module.exports = { typeForEvent };
