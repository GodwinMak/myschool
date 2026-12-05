import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Chat from './Chat.js';
import User from './User.js';

const ChatMessage = sequelize.define('chat_chat_messages', {
  id: { type: DataTypes.CHAR(36), primaryKey: true },
  chat_id: {
    type: DataTypes.CHAR(36),
    references: { model: "chat_chats", key: 'id' },
  },
  sender_id: {
    type: DataTypes.CHAR(36),
    references: { model: "reg_users", key: 'id' },
  },
  encrypted_message: DataTypes.TEXT,
  sent_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  timestamps: false,
  tableName: 'chat_chat_messages',
});

ChatMessage.belongsTo(Chat, { foreignKey: 'chat_id' });
ChatMessage.belongsTo(User, { foreignKey: 'sender_id' });

export default ChatMessage;
