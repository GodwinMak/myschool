// Demo schools run for a time range. After demo_end (East Africa Time) the demo is over:
// sign-in and the API are refused until the platform owner extends the date or makes the school ACTIVE.
const todayEAT = (now = Date.now()) => new Date(now + 3 * 3600e3).toISOString().slice(0, 10);
const ymd = (d) => (d ? String(d).slice(0, 10) : null);
const demoExpired = (school, now) => !!school && school.status === "DEMO" && !!school.demo_end && ymd(school.demo_end) < todayEAT(now);
const DEMO_ENDED_MESSAGE = "The demo period of this school has ended. Please contact MYSCHOOL support to continue.";
module.exports = { todayEAT, ymd, demoExpired, DEMO_ENDED_MESSAGE };
