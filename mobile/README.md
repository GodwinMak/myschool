# MYSCHOOL mobile (recovered)

Expo SDK 58 / React Native 0.88 / expo-router / NativeWind rebuild of the MYSCHOOL app (`tz.myschool.app`), written by hand from the decompiled Hermes bytecode of the Android release. 19 routes: login, home, more, notifications, profile, lesson, students, classes, people, reports, fees, finance, subjects, announcements, calendar, child-attendance, attendance, and chat (list, new, thread).

## Run
```
npm install
EXPO_PUBLIC_API_URL=https://api.myschool.co.tz npx expo start
```
`tsc --noEmit` passes and `expo export --platform android` bundles successfully. It has **not** been run on a device or against the live API.

## What is recovered with confidence
Route list, role logic (ADMIN / TEACHER / PARENT and `can()` permission keys), API endpoints, socket events, storage keys, UI strings, upload limits (photo 10 MB, video 25 MB, file 10 MB), Expo config and EAS project id.

## Verified against the backend
Endpoints, response shapes, IDs (UUID strings), chat REST + socket events, announcements, finance, notifications, parent portal, dashboard and class overview were checked against the backend source (`backend_clean.zip`). Screens not yet re-checked line by line: attendance/timetable, subjects allocation, exam/academic report cards, profile.

Navigation: tabs live in `app/(app)/tabs/` (thin re-exports of the screens in `app/(app)/`); all other screens are pushed over them by the stack in `app/(app)/_layout.tsx`. The un-prefixed copies (`/home`, `/fees`, ...) still exist and may be deleted once nothing links to them.

## Not recovered / uncertain
- Bytecode has no source, so layout and styling are approximated from class names; no pixel parity.
- Response field names and shapes, and HTTP methods, are inferred. Expect small mismatches; see `docs/API.md`.
- `app/(app)/academic.tsx` is a redirect to Students; the original screen could not be identified.
- Dark-mode main text colour; Home bell icon routes to chat as in the bundle.
- Icons/splash are extracted from the original app at low resolution (icon was 192 px). Replace with originals if you have them.
- Signing keystores and Expo credentials were never touched and are not included.

## Security
No secrets were found in the bundle. The API URL and push project id are public config.
