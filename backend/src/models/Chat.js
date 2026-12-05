// Teacher <-> parent chat. A conversation is DIRECT (exactly two people, the inbox) or a GROUP
// (a teacher and the parents they chose). Members are user accounts.
module.exports = (sequelize, DataTypes) => ({
  conversation: sequelize.define(
    "chat_conversations",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      school_id: { type: DataTypes.UUID, allowNull: false },
      type: { type: DataTypes.ENUM("DIRECT", "GROUP"), allowNull: false },
      title: { type: DataTypes.STRING(100), allowNull: true },
      created_by: { type: DataTypes.UUID, allowNull: false },
      // "<smaller user id>:<larger user id>" so a pair of people has one direct chat
      direct_key: { type: DataTypes.STRING(80), allowNull: true },
      last_message_at: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: "chat_conversations", timestamps: true, indexes: [{ fields: ["school_id", "direct_key"] }] }
  ),
  member: sequelize.define(
    "chat_members",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      conversation_id: { type: DataTypes.UUID, allowNull: false },
      user_id: { type: DataTypes.UUID, allowNull: false },
      role: { type: DataTypes.ENUM("OWNER", "MEMBER"), allowNull: false, defaultValue: "MEMBER" },
      last_read_at: { type: DataTypes.DATE, allowNull: true },
      last_delivered_at: { type: DataTypes.DATE, allowNull: true },
      cleared_at: { type: DataTypes.DATE, allowNull: true }, // "delete chat" for me: history before this is hidden from me
    },
    { tableName: "chat_members", timestamps: true, indexes: [{ unique: true, fields: ["conversation_id", "user_id"] }, { fields: ["user_id"] }] }
  ),
  message: sequelize.define(
    "chat_messages",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      conversation_id: { type: DataTypes.UUID, allowNull: false },
      sender_id: { type: DataTypes.UUID, allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false }, // text, or the caption of a file ("" when none)
      mentions: { type: DataTypes.TEXT, allowNull: true }, // JSON list of the user ids tagged with @ (groups)
      file_name: { type: DataTypes.STRING(255), allowNull: true },
      file_mime: { type: DataTypes.STRING(120), allowNull: true },
      file_size: { type: DataTypes.INTEGER, allowNull: true },
      file_key: { type: DataTypes.STRING(255), allowNull: true }, // where it is stored: <school id>/<random name>
      reply_to_id: { type: DataTypes.UUID, allowNull: true }, // the message this one answers (same conversation)
      deleted_at: { type: DataTypes.DATE, allowNull: true }, // deleted for everyone: shown as "This message was deleted"
    },
    { tableName: "chat_messages", timestamps: true, updatedAt: false, indexes: [{ fields: ["conversation_id", "createdAt"] }] }
  ),
  // "delete for me": messages one person has hidden from their own view
  hide: sequelize.define(
    "chat_message_hides",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      message_id: { type: DataTypes.UUID, allowNull: false },
      conversation_id: { type: DataTypes.UUID, allowNull: false },
      user_id: { type: DataTypes.UUID, allowNull: false },
    },
    { tableName: "chat_message_hides", timestamps: true, updatedAt: false, indexes: [{ unique: true, fields: ["message_id", "user_id"] }, { fields: ["conversation_id", "user_id"] }] }
  ),
});
