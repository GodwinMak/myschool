const bcrypt = require("bcrypt");

// Creates the system admin, or (reset=true) sets a new password on an existing one and
// re-activates it. This is how the FIRST admin is made, and the recovery path if every admin
// is locked out: it needs shell access to the server, which is the point.
const upsertSystemAdmin = async (db, { email, username, password, reset = false }) => {
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new Error("A valid email is required");
  if (!password || String(password).length < 8) throw new Error("Password must be at least 8 characters");

  const hashed = await bcrypt.hash(password, 10);
  const existing = await db.system_admin.findOne({ where: { email } });

  if (existing) {
    if (!reset) throw new Error(`A system admin with ${email} already exists (use --reset-password to set a new password)`);
    await existing.update({ password: hashed, status: true });
    return { action: "reset", admin: existing };
  }
  const admin = await db.system_admin.create({
    username: username || email,
    email,
    password: hashed,
    role: "SYSTEM ADMIN"
  });
  return { action: "created", admin };
};

module.exports = { upsertSystemAdmin };
