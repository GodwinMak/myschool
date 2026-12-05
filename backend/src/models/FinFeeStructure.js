// The fee structure of one academic year for one school.
//   installments: [{ label, due_date|null, term }]                       (school-fee payments, in order)
//   school_fees:  { [class_level_id]: [amount per instalment] }
//   other_fees:   [{ id, name, optional, amounts: { [level: PRIMARY|O-Level|A-Level]: amount } }]
//   boarding_fees:[{ id, name, amounts: { [term number]: amount } }]
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "fin_fee_structures",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false, references: { model: "reg_schools", key: "id" }, onDelete: "CASCADE" },
      academic_year: { type: DataTypes.INTEGER, allowNull: false },
      installments: { type: DataTypes.JSON, allowNull: false },
      school_fees: { type: DataTypes.JSON, allowNull: false },
      other_fees: { type: DataTypes.JSON, allowNull: false },
      boarding_fees: { type: DataTypes.JSON, allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "fin_fee_structures", indexes: [{ unique: true, fields: ["school_id", "academic_year"], name: "uq_fee_structure_school_year" }] }
  );
};
