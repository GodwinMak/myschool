// Usage (from the backend folder):  node scripts/test-email.js you@gmail.com
require("dotenv").config();
const sendEmail = require("../src/utils/sendEmail");

const to = process.argv[2];
if (!to) {
  console.log("Usage: node scripts/test-email.js you@example.com");
  process.exit(1);
}
sendEmail(to, "MYSCHOOL test email", "If you can read this, MYSCHOOL can send email.").then((ok) => {
  console.log(ok ? "Sent. Check the inbox (and spam)." : "FAILED. See the error above.");
  process.exit(ok ? 0 : 1);
});
