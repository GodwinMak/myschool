import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Teacher from './Teacher.js';

const OnDutyWeek = sequelize.define('evt_on_duty_week', {
  id: { type: DataTypes.CHAR(36), primaryKey: true },
  teacher_id: {
    type: DataTypes.CHAR(36),
    references: { model: "reg_teachers", key: 'id' },
  },
  start_date: DataTypes.DATE,
  end_date: DataTypes.DATE,
}, {
  timestamps: false,
  tableName: 'evt_on_duty_week',
});

OnDutyWeek.belongsTo(Teacher, { foreignKey: 'teacher_id' });

export default OnDutyWeek;
