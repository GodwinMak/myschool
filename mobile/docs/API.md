# API endpoints used by the app (recovered from the Hermes bundle)

Base URL: `EXPO_PUBLIC_API_URL` (default `https://api.myschool.co.tz`). Auth: `Authorization: Bearer <token>`. Socket.io connects to the same host with the token. HTTP methods and response shapes are inferred from the code and are **not verified** against the backend.

- `/api/announcements`
- `/api/announcements/${a.id}`
- `/api/announcements/recipients`
- `/api/attendance/devices`
- `/api/attendance/devices/${t.user_id}`
- `/api/attendance/geo`
- `/api/attendance/lessons/${id}/students`
- `/api/attendance/lessons/mine`
- `/api/attendance/me/${kind}`
- `/api/attendance/me/today`
- `/api/attendance/report`
- `/api/attendance/students/${id}`
- `/api/attendance/teachers`
- `/api/attendance/timetable`
- `/api/attendance/timetable/${f.id}`
- `/api/auth/login`
- `/api/calendar`
- `/api/calendar/${f.id}`
- `/api/chat/contacts`
- `/api/chat/conversations`
- `/api/chat/conversations/${id}`
- `/api/chat/conversations/${id}/members/${user`
- `/api/chat/conversations/${id}/messages`
- `/api/chat/conversations/${id}/read`
- `/api/chat/conversations/direct`
- `/api/chat/conversations/group`
- `/api/chat/messages/${id}`
- `/api/chat/push-token`
- `/api/class-level/details/${cls.id}`
- `/api/class-level/overview`
- `/api/exam/academic/comment`
- `/api/exam/academic/student/${id}`
- `/api/exam/academic/students`
- `/api/exam/options`
- `/api/finance/students`
- `/api/finance/students/${sel.student_id`
- `/api/notifications`
- `/api/notifications/read`
- `/api/notifications/unread-count`
- `/api/parent/portal/children`
- `/api/parent/portal/children/${child.id}/report`
- `/api/parent/portal/children/${id}/fees`
- `/api/parent/portal/children/${id}/report`
- `/api/parent/user/${u.id}/children`
- `/api/school/dashboard/summary`
- `/api/subject/allocations`
- `/api/subject/allocations/set`
- `/api/teacher/me/access`
- `/api/user`
- `/api/user/me`
- `/api/user/me/password`

Socket events: chat:message, chat:update, chat:read, chat:removed, chat:receipt, chat:deleted, chat:presence:init, chat:presence, chat:typing (client emits chat:typing).
