const nodemailer = require("nodemailer");

// One shared connection config for the whole app. Set these in backend/.env:
//   EMAIL_HOST=mail.myschool.co.tz   EMAIL_PORT=465   EMAIL_SECURE=true
//   EMAIL_USER=noreply@myschool.co.tz   EMAIL_PASS=...   EMAIL_FROM="MYSCHOOL <noreply@myschool.co.tz>"
let transporter;
const getTransporter = () => {
  if (transporter) return transporter;
  const port = Number(process.env.EMAIL_PORT) || 465;
  // "false" used to count as true (any non-empty string is truthy), so compare explicitly.
  const secure = process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE === "true" : port === 465;
  const options = {
    host: process.env.EMAIL_HOST,
    port,
    secure,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
  };
  if (process.env.EMAIL_SERVICE) options.service = process.env.EMAIL_SERVICE;
  transporter = nodemailer.createTransport(options);
  return transporter;
};

// Never throws: callers treat email as best effort. Returns true when the mail server accepted it.
module.exports = async (email, subject, text, html) => {
  if (!email) return false;
  try {
    const info = await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject,
      text,
      ...(html ? { html } : {}),
    });
    console.log(`Email sent to ${email}: ${info.response || info.messageId}`);
    return true;
  } catch (error) {
    console.log(`Error sending email to ${email}:`, error.message);
    return false;
  }
};
