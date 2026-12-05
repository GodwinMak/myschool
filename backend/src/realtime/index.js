// Holds the socket.io server so controllers can push events without importing server.js.
// Every signed-in user joins the room "user:<id>"; we emit to the rooms of the people concerned.
const jwt = require("jsonwebtoken");

let io = null;
const online = new Map(); // user id -> number of open connections (phone + computer = 2)
const isOnline = (id) => (online.get(String(id)) || 0) > 0;
const room = (userId) => `user:${userId}`;

const attach = (server, { onConnect, onOnline, onOffline } = {}) => {
  io = server;
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error("NO_TOKEN"));
      const user = jwt.verify(String(token).replace(/^Bearer /, ""), process.env.JWT_SECRET);
      if (!user || !user.id || !user.school_id || !["ADMIN", "TEACHER", "PARENT"].includes(user.role)) return next(new Error("FORBIDDEN"));
      socket.data.user = { id: user.id, role: user.role, school_id: user.school_id };
      next();
    } catch {
      next(new Error("BAD_TOKEN"));
    }
  });
  io.on("connection", (socket) => {
    const me = socket.data.user;
    socket.join(room(me.id));
    const n = (online.get(me.id) || 0) + 1;
    online.set(me.id, n);
    if (n === 1 && onOnline) Promise.resolve(onOnline(me)).catch(() => {});
    if (onConnect) Promise.resolve(onConnect(socket, me)).catch(() => {});
    socket.on("disconnect", () => {
      const left = (online.get(me.id) || 1) - 1;
      if (left <= 0) {
        online.delete(me.id);
        if (onOffline) Promise.resolve(onOffline(me)).catch(() => {});
      } else online.set(me.id, left);
    });
  });
};

const emitTo = (userIds, event, payload) => {
  if (!io) return;
  for (const id of new Set(userIds.map(String))) io.to(room(id)).emit(event, payload);
};

module.exports = { attach, emitTo, room, isOnline };
