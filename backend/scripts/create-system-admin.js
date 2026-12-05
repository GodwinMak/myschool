#!/usr/bin/env node
// Create the first system admin (or recover access) from the server:
//
//   npm run admin:create -- you@example.com
//   npm run admin:create -- you@example.com --username "Godwin"
//   npm run admin:create -- you@example.com --reset-password     (existing admin: new password)
//
// The password is asked for interactively (not shown, not in shell history).
// For automation only: SYSADMIN_PASSWORD=... npm run admin:create -- you@example.com
require("dotenv").config();
const readline = require("readline");

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const email = args.find((a) => !a.startsWith("--") && a !== option("--username"));

const ask = (question, hidden = false) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = false;
    rl._writeToOutput = function (text) {
      if (rl.stdoutMuted && !/[\r\n]/.test(text)) return; // swallow typed characters
      rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    rl.stdoutMuted = hidden;
  });

(async () => {
  if (!email) {
    console.error('Usage: npm run admin:create -- <email> [--username "Name"] [--reset-password]');
    process.exit(1);
  }
  let password = process.env.SYSADMIN_PASSWORD;
  if (!password) {
    password = await ask("New password (min 8 characters): ", true);
    const again = await ask("Repeat password: ", true);
    if (password !== again) {
      console.error("Passwords do not match.");
      process.exit(1);
    }
  }

  const db = require("../src/models");
  const { upsertSystemAdmin } = require("../src/utils/systemAdminBootstrap");
  try {
    const { action, admin } = await upsertSystemAdmin(db, {
      email,
      username: option("--username"),
      password,
      reset: flag("--reset-password")
    });
    console.log(action === "created" ? `System admin created: ${admin.email}` : `Password reset and account activated: ${admin.email}`);
    console.log("You can now log in at the normal login page with this email.");
  } catch (error) {
    console.error(`Failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await db.sequelize.close();
  }
})();
