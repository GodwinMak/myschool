import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import School from './School.js';

const Event = sequelize.define('evt_events', {
  id: { type: DataTypes.CHAR(36), primaryKey: true },
  event_name: DataTypes.STRING(150),
  school_id: {
    type: DataTypes.CHAR(36),
    references: { model: "reg_schools", key: 'id' },
  },
  start_datetime: DataTypes.DATE,
  end_datetime: DataTypes.DATE,
}, {
  timestamps: false,
  tableName: 'evt_events',
});

Event.belongsTo(School, { foreignKey: 'school_id' });

export default Event;
