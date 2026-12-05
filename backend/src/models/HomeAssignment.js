import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Subject from './Subject.js';
import ClassLevel from './ClassLevel.js';

const HomeAssignment = sequelize.define('asn_home_assignments', {
  id: { type: DataTypes.CHAR(36), primaryKey: true },
  subject_id: {
    type: DataTypes.CHAR(36),
    references: { model: "res_subjects", key: 'id' },
  },
  class_level_id: {
    type: DataTypes.CHAR(36),
    references: { model: "reg_class_levels", key: 'id' },
  },
  description: DataTypes.TEXT,
  instructions: DataTypes.JSON,
  file_path: DataTypes.TEXT,
  start_datetime: DataTypes.DATE,
  end_datetime: DataTypes.DATE,
}, {
  timestamps: false,
  tableName: 'asn_home_assignments',
});

HomeAssignment.belongsTo(Subject, { foreignKey: 'subject_id' });
HomeAssignment.belongsTo(ClassLevel, { foreignKey: 'class_level_id' });

export default HomeAssignment;
