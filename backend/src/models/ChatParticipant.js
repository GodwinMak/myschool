import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Chat from './Chat.js';
import User from './User.js';

const ChatParticipant = sequelize.define('chat_chat_participants', {
  id: { type: DataTypes.CHAR(36), primaryKey: true },
  chat_id: {
    type: DataTypes.CHAR(36),
    references: { model: "chat_chats", key: 'id' },
  },
  user_id: {
    type: DataTypes.CHAR(36),
    references: { model: "reg_users", key: 'id' },
  },
}, {
  timestamps: false,
  tableName: 'chat_chat_participants',
});

ChatParticipant.belongsTo(Chat, { foreignKey: 'chat_id' });
ChatParticipant.belongsTo(User, { foreignKey: 'user_id' });

export default ChatParticipant;
