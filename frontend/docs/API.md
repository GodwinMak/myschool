# API used by the web app

Base URL: `VITE_API_URL` (default `https://api.myschool.co.tz`). Auth: `Authorization: Bearer <JWT>` from `localStorage.token`; `localStorage.user` and `localStorage.school` hold the profile.
All path prefixes below were checked against the mounts in `backend_clean/src/server.js`:
`auth, school, teacher, parent, student, term, grade-format, subject, exam, calendar, user, class-level, finance, chat, attendance, notifications, announcements, system-admin, modules, public`.
Individual routes were extracted from the bundle's call sites; the per-route audit against the backend controllers done for the mobile app was **not** repeated for the web app.

| Area | Endpoints seen in the code |
|---|---|
| Auth | `POST /api/auth/login`, `/change-password`, `/change-my-password`, `/update-user/:id` |
| School | `/api/school`, `/school/create`, `/school/complete-setup`, `/school/count/status`, `/school/dashboard/summary` |
| Users | `/api/user`, `/user/me`, `/user/me/password`, `/api/teacher/*` (list, roles, me/access), `/api/student/*`, `/api/parent/*` (children, portal/children) |
| Academics | `/api/term/*`, `/api/subject/*` (overview, necta, allocations), `/api/exam/*` (types, options, academic/results, comment), `/api/grade-format/*`, `/api/calendar` |
| Classes | `/api/class-level/*` (create, update, delete, overview, details, bulk, assign-stream, remove-students, sub-class-level/*, with-fees) |
| Finance | `/api/finance/structure`, `/settings`, `/students`, `/payments` |
| Attendance | `/api/attendance/{timetable,geo,teachers,students,report,devices}` |
| Comms | `/api/announcements` (+`/recipients`), `/api/notifications` (+`/read`), `/api/chat/{conversations,contacts,messages}` |
| Platform | `/api/system-admin/*` (me, profile, password, deactivate, platform/{stats,schools,demo-requests}), `/api/modules/:id`, `/api/public/demo-requests` |

## Socket.io (chat)
Same origin as the API. Events: `chat:message`, `chat:update`, `chat:read`, `chat:removed`, `chat:deleted`, `chat:receipt`, `chat:presence`, `chat:presence:init`, `chat:typing`.

## PDFs
Receipt and report-card PDFs are generated in the browser with `@react-pdf/renderer` (`src/pdf/`), loaded lazily.
