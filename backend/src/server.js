const  express = require('express');
const  http =  require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const cors = require("cors");

dotenv.config();

// CORS_ORIGIN="https://app.example.com,http://localhost:5173". Unset = allow all (dev only).
const corsOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
const corsOrigin = corsOrigins.length ? corsOrigins : "*";

const app = express();
app.use(cors({ origin: corsOrigin }));
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST']
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const shoolRoutes = require("./routes/registration/School");
const TeacherRoutes = require("./routes/registration/Teacher");
const ParentRoutes = require("./routes/registration/Parent");
const StudentRoutes = require("./routes/registration/Student");
const TermRoutes = require("./routes/results/Term");
const GradeRoutes = require("./routes/results/Grade");
const SubjectRoutes = require("./routes/results/Subject");
const ExamRoutes = require("./routes/results/Exam");
const CalendarRoutes = require("./routes/results/Calendar");
const authRoutes = require("./routes/registration/auth");
const userRoutes = require("./routes/registration/user");
const systemAdminRoutes = require("./routes/registration/systemAdmin");
const classLevelRoutes = require("./routes/registration/ClassLevel");
const financeRoutes = require("./routes/finance");
const chatRoutes = require("./routes/chat");
const attendanceRoutes = require("./routes/Attendance");
const { notifications: notificationRoutes, announcements: announcementRoutes } = require("./routes/notifications");
const reminders = require("./utils/reminders");
const realtime = require("./realtime");
const chatController = require("./controllers/chat/Chat");
const platformRoutes = require("./routes/registration/platform");
const publicRoutes = require("./routes/public");
const moduleRoutes = require("./routes/modules");
const { authenticateToken } = require("./middleware/auth");
const moduleGuard = require("./middleware/moduleGuard");
const moduleErrorHandler = require("./middleware/moduleErrorHandler");

// Marketing-site endpoints (no login). Behind a proxy (nginx), set TRUST_PROXY=1 so req.ip is the visitor.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.use("/api/public", publicRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/school", authenticateToken, shoolRoutes, moduleErrorHandler());
app.use("/api/teacher", authenticateToken, TeacherRoutes, moduleErrorHandler());
app.use("/api/parent", authenticateToken, ParentRoutes, moduleErrorHandler());
app.use("/api/student", authenticateToken, StudentRoutes, moduleErrorHandler());
app.use("/api/modules", moduleRoutes);
app.use("/api/term", authenticateToken, TermRoutes, moduleErrorHandler());
app.use("/api/grade-format", authenticateToken, GradeRoutes, moduleErrorHandler());
app.use("/api/subject", authenticateToken, SubjectRoutes, moduleErrorHandler());
// Exams, exam types, marks and the academic result views (/api/exam/academic/...)
app.use("/api/exam", authenticateToken, ExamRoutes, moduleErrorHandler());
app.use("/api/calendar", authenticateToken, CalendarRoutes, moduleErrorHandler());
app.use("/api/user", authenticateToken, moduleGuard("registration"), userRoutes, moduleErrorHandler());
app.use("/api/class-level", authenticateToken, classLevelRoutes, moduleErrorHandler());
app.use("/api/finance", authenticateToken, financeRoutes, moduleErrorHandler());
app.use("/api/chat", authenticateToken, chatRoutes, moduleErrorHandler());
app.use("/api/attendance", authenticateToken, attendanceRoutes, moduleErrorHandler());
// Notification list + school announcements (any signed-in school user; the controller checks who may post)
app.use("/api/notifications", authenticateToken, notificationRoutes, moduleErrorHandler());
app.use("/api/announcements", authenticateToken, announcementRoutes, moduleErrorHandler());
// Platform controls (stats, user detail, admin management). Mounted before the generic
// /api/system-admin router; it authenticates + checks system admin itself.
app.use("/api/system-admin/platform", platformRoutes);
app.use("/api/system-admin", systemAdminRoutes);

// Last-resort handler so an unexpected throw returns JSON instead of an HTML stack trace.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});


// Socket.io: signed-in teachers and parents get live chat events (see realtime/index.js)
realtime.attach(io, {
  onOnline: chatController.userOnline,
  onOffline: chatController.userOffline,
  onConnect: async (socket, user) => {
    // "typing..." goes only to the other members of that conversation
    socket.on("chat:typing", async ({ conversation_id } = {}) => {
      try {
        const ids = await chatController.memberIds(conversation_id, user.id);
        realtime.emitTo(ids.filter((id) => id !== user.id), "chat:typing", { conversation_id, user_id: user.id });
      } catch { /* ignore */ }
    });
    await chatController.onConnect(socket, user); // presence list + "delivered" for what arrived while offline
  },
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  // DB connection status is logged by models/index.js (sequelize.authenticate()).
  console.log(`Backend listening on http://localhost:${PORT}`);
  reminders.start(); // event reminders (push + in-app); DISABLE_REMINDERS=1 turns them off
});


