// Platform-wide controls for system admins. Everything here requires a logged-in, ACTIVE
// system admin (checked against the database on every request).
//
//   GET   /stats                       numbers for the overview (users, schools, admins)
//   GET   /users/:id                   one school admin in full (school + profile), any school
//   POST  /users/:id/reset-password    one-time reset link for a school admin
//   GET   /admins                      all system admins
//   PATCH /admins/:id/status           activate / deactivate a system admin
//   POST  /admins/:id/reset-password   one-time reset link for a system admin
//   POST  /schools                     create a school (name only) + its admin with a temporary password
//   PATCH /schools/:id/status          set a school DEMO | ACTIVE | INACTIVE
//   GET   /demo-requests               "Book a demo" leads (filter ?status=NEW, newest first)
//   PATCH /demo-requests/:id           set status NEW | CONTACTED | DEMO_DONE | CLOSED
//   DELETE /demo-requests/:id          delete a request
//
// Listing / (de)activating / deleting school admins is /api/user (system admins see admins only).
const express = require("express");
const { fn, col } = require("sequelize");
const { authenticateToken, invalidateSchoolStatus } = require("../../middleware/auth");
const { requireSystemAdmin } = require("../../middleware/systemAdmin");
const db = require("../../models");
const bcrypt = require("bcrypt");
const { MODULE_KEYS } = require("../../config/modules");
const sendEmail = require("../../utils/sendEmail");
const { todayEAT, ymd } = require("../../utils/demo");
const { issueResetToken, buildResetLink } = require("../../utils/resetToken");

const SCHOOL_STATUSES = ["DEMO", "ACTIVE", "INACTIVE"];
const router = express.Router();
router.use(authenticateToken, requireSystemAdmin);

const User = db.user;
const School = db.school;
const SystemAdmin = db.system_admin;

const ROLES = ["ADMIN", "TEACHER", "PARENT", "STUDENT"];
const safeAdmin = (a) => ({ id: a.id, username: a.username, email: a.email, role: a.role, status: a.status, createdAt: a.createdAt });

router.get("/stats", async (req, res) => {
  try {
    const [roleRows, schoolRows, topRows, adminRows, recent, setupPending, leadRows, recentSchools, recentLeads] = await Promise.all([
      User.findAll({ attributes: ["role", "status", [fn("COUNT", col("id")), "count"]], group: ["role", "status"], raw: true }),
      School.findAll({ attributes: ["status", [fn("COUNT", col("id")), "count"]], group: ["status"], raw: true }),
      User.findAll({
        attributes: ["school_id", [fn("COUNT", col("id")), "count"]],
        where: { school_id: { [db.Sequelize.Op.ne]: null } },
        group: ["school_id"],
        order: [[fn("COUNT", col("id")), "DESC"]],
        limit: 10,
        raw: true
      }),
      SystemAdmin.findAll({ attributes: ["status", [fn("COUNT", col("id")), "count"]], group: ["status"], raw: true }),
      // newest school admins (not other users: those belong to the schools)
      User.findAll({
        where: { role: "ADMIN" },
        attributes: ["id", "first_name", "last_name", "email", "status", "school_id", "must_change_password", "createdAt"],
        order: [["createdAt", "DESC"]],
        limit: 6
      }),
      School.count({ where: { setup_completed: false } }),
      db.demo_request.findAll({ attributes: ["status", [fn("COUNT", col("id")), "count"]], group: ["status"], raw: true }),
      School.findAll({
        attributes: ["id", "school_name", "region", "status", "setup_completed", "createdAt"],
        order: [["createdAt", "DESC"]],
        limit: 6
      }),
      db.demo_request.findAll({
        attributes: ["id", "name", "school_name", "phone", "status", "school_id", "createdAt"],
        order: [["createdAt", "DESC"]],
        limit: 5
      })
    ]);

    const by_role = Object.fromEntries(ROLES.map((r) => [r, { total: 0, active: 0, inactive: 0 }]));
    let total = 0, active = 0;
    for (const row of roleRows) {
      const n = Number(row.count);
      const bucket = by_role[row.role] || (by_role[row.role] = { total: 0, active: 0, inactive: 0 });
      bucket.total += n;
      // MySQL returns booleans as 0/1
      const isActive = row.status === true || row.status === 1 || row.status === "1";
      bucket[isActive ? "active" : "inactive"] += n;
      total += n;
      if (isActive) active += n;
    }

    const schools = { total: 0, demo: 0, active: 0, inactive: 0, setup_pending: Number(setupPending) };
    for (const row of schoolRows) {
      const n = Number(row.count);
      schools.total += n;
      if (row.status === "ACTIVE") schools.active += n;
      else if (row.status === "DEMO") schools.demo += n;
      else schools.inactive += n;
    }

    const demo_requests = { total: 0, new: 0, contacted: 0, demo_done: 0, closed: 0 };
    for (const row of leadRows) {
      const n = Number(row.count);
      demo_requests.total += n;
      if (row.status in { NEW: 1, CONTACTED: 1, DEMO_DONE: 1, CLOSED: 1 }) demo_requests[String(row.status).toLowerCase()] += n;
    }

    const system_admins = { total: 0, active: 0, inactive: 0 };
    for (const row of adminRows) {
      const n = Number(row.count);
      const isActive = row.status === true || row.status === 1 || row.status === "1";
      system_admins.total += n;
      system_admins[isActive ? "active" : "inactive"] += n;
    }

    const ids = [...new Set([...topRows.map((r) => r.school_id), ...recent.map((a) => a.school_id)].filter(Boolean))];
    const names = ids.length ? await School.findAll({ where: { id: ids }, attributes: ["id", "school_name"], raw: true }) : [];
    const nameById = Object.fromEntries(names.map((s) => [s.id, s.school_name]));

    res.json({
      users: { total, active, inactive: total - active, by_role },
      schools,
      demo_requests,
      system_admins,
      top_schools: topRows.map((r) => ({ school_id: r.school_id, school_name: nameById[r.school_id] || null, users: Number(r.count) })),
      recent_admins: recent.map((a) => ({ ...a.toJSON(), school_name: nameById[a.school_id] || null })),
      recent_schools: recentSchools,
      recent_demo_requests: recentLeads,
      // When false, "inactive" is a label only: those users can still log in.
      enforce_user_status: process.env.ENFORCE_USER_STATUS === "true"
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load stats", error: err.message });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    // School admins only: other users are the school's own business.
    const user = await User.findOne({
      where: { id: req.params.id, role: "ADMIN" },
      attributes: { exclude: ["password"] },
      include: [
        { model: School, attributes: ["id", "school_name", "region", "district", "status"] },
        ...[db.admin, db.teacher, db.parent, db.student].map((model) => ({ model, required: false }))
      ]
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to load user", error: err.message });
  }
});

const sendResetLink = async (res, account, subject, label) => {
  const token = await issueResetToken(account.id);
  const link = buildResetLink(account.email, token);
  let emailed = false;
  if (account.email) {
    await sendEmail(account.email, subject, `${label}\n${link}\nThis link works once and expires in 24 hours.`);
    emailed = true; // sendEmail logs its own errors and does not throw, so this means "attempted"
  }
  res.json({ message: "Reset link created", reset_link: link, emailed, expires_in_hours: 24 });
};

router.post("/users/:id/reset-password", async (req, res) => {
  try {
    const user = await User.findOne({ where: { id: req.params.id, role: "ADMIN" }, attributes: ["id", "email"] });
    if (!user) return res.status(404).json({ message: "School admin not found" });
    if (!user.email) return res.status(400).json({ message: "This user has no email address, so a reset link cannot be created" });
    await sendResetLink(res, user, "Reset your password", "A system administrator has asked you to set a new password:");
  } catch (err) {
    res.status(500).json({ message: "Failed to create reset link", error: err.message });
  }
});

router.get("/admins", async (req, res) => {
  try {
    const admins = await SystemAdmin.findAll({ order: [["createdAt", "ASC"]] });
    res.json({ admins: admins.map(safeAdmin) });
  } catch (err) {
    res.status(500).json({ message: "Failed to load admins", error: err.message });
  }
});

router.patch("/admins/:id/status", async (req, res) => {
  try {
    if (typeof req.body.status !== "boolean") {
      return res.status(400).json({ message: "status must be true or false" });
    }
    const { status } = req.body;
    const admin = await SystemAdmin.findByPk(req.params.id);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    if (!status) {
      if (String(admin.id) === String(req.user.id)) {
        return res.status(400).json({ message: "You cannot deactivate your own account" });
      }
      // Never leave the platform without an active system admin.
      const otherActive = await SystemAdmin.count({ where: { status: true, id: { [db.Sequelize.Op.ne]: admin.id } } });
      if (otherActive === 0) {
        return res.status(400).json({ code: "LAST_ADMIN", message: "This is the last active system admin and cannot be deactivated" });
      }
    }
    await admin.update({ status });
    res.json({ message: "Admin status updated", admin: safeAdmin(admin) });
  } catch (err) {
    res.status(500).json({ message: "Failed to update admin", error: err.message });
  }
});

router.post("/admins/:id/reset-password", async (req, res) => {
  try {
    const admin = await SystemAdmin.findByPk(req.params.id, { attributes: ["id", "email"] });
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    await sendResetLink(res, admin, "Reset your admin password", "A system administrator has asked you to set a new password:");
  } catch (err) {
    res.status(500).json({ message: "Failed to create reset link", error: err.message });
  }
});

// Create a school with only its name, plus the school admin (email + temporary password).
// The admin signs in at /login, must replace the temporary password, then sets the school up.
router.post("/schools", async (req, res) => {
  const school_name = String(req.body.school_name || "").trim().replace(/\s+/g, " ");
  const email = String(req.body.admin_email || "").trim().toLowerCase();
  const password = String(req.body.temp_password || "");
  const adminName = String(req.body.admin_name || "").trim().replace(/\s+/g, " ");
  const demoRequestId = req.body.demo_request_id || null;
  const status = String(req.body.status || "DEMO").toUpperCase();
  if (!SCHOOL_STATUSES.includes(status)) return res.status(400).json({ message: "Invalid school status." });
  const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) && !Number.isNaN(Date.parse(v));
  let demo_start = null, demo_end = null;
  if (status === "DEMO") {
    demo_start = req.body.demo_start || todayEAT();
    demo_end = req.body.demo_end;
    if (!isDay(demo_start) || !isDay(demo_end)) return res.status(400).json({ message: "Choose the first and last day of the demo." });
    if (demo_end < demo_start) return res.status(400).json({ message: "The demo cannot end before it starts." });
    if (demo_end < todayEAT()) return res.status(400).json({ message: "The last day of the demo is already in the past." });
  }

  if (school_name.length < 2 || school_name.length > 150) return res.status(400).json({ message: "Enter the school name (2 to 150 characters)." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ message: "Enter a valid admin email address." });
  if (password.length < 8) return res.status(400).json({ message: "The temporary password must be at least 8 characters." });

  try {
    if (await School.findOne({ where: { school_name } })) return res.status(409).json({ message: "A school with this name already exists." });
    const taken = (await User.findOne({ where: { email } })) || (await SystemAdmin.findOne({ where: { email } }));
    if (taken) return res.status(409).json({ message: "This email is already used by another account." });

    const [first, ...rest] = (adminName || email.split("@")[0]).split(" ");
    const hashed = await bcrypt.hash(password, 10);

    const result = await db.sequelize.transaction(async (t) => {
      const school = await School.create(
        { school_name, district: "", region: "", country: "Tanzania", reg_number: "", school_levels: [], setup_completed: false, status, demo_start, demo_end },
        { transaction: t }
      );
      await db.school_module.bulkCreate(
        MODULE_KEYS.map((key) => ({ school_id: school.id, module_key: key, is_enabled: true })),
        { transaction: t }
      );
      const user = await User.create(
        {
          username: email, email, password: hashed, role: "ADMIN", school_id: school.id,
          first_name: first.slice(0, 50), last_name: rest.join(" ").slice(0, 50),
          status: true, must_change_password: true,
        },
        { transaction: t }
      );
      await db.admin.create({ user_id: user.id }, { transaction: t });
      if (demoRequestId) {
        await db.demo_request.update({ school_id: school.id }, { where: { id: demoRequestId }, transaction: t });
      }
      return { school, user };
    });

    // Email the admin the login (best effort; the platform owner also sees the details to copy).
    const loginUrl = (process.env.APP_URL || "https://myschool.co.tz").replace(/\/$/, "") + "/login";
    const range = status === "DEMO" ? `Your demo runs from ${demo_start} to ${demo_end} (both days included).` : "";
    const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const email_sent = await sendEmail(
      email,
      status === "DEMO" ? "Your MYSCHOOL demo is ready" : "Your MYSCHOOL account is ready",
      `Hello ${first},\n\nYour MYSCHOOL account for ${school_name} is ready.\n${range ? range + "\n" : ""}\nSign in: ${loginUrl}\nEmail: ${email}\nTemporary password: ${password}\n\nYou will be asked to choose your own password the first time you sign in.\n\nMYSCHOOL\ninfo@myschool.co.tz`,
      `<p>Hello ${esc(first)},</p><p>Your MYSCHOOL account for <b>${esc(school_name)}</b> is ready.</p>${range ? `<p><b>${range}</b></p>` : ""}<p>Sign in: <a href="${loginUrl}">${loginUrl}</a><br>Email: ${esc(email)}<br>Temporary password: <b style="font-family:monospace">${esc(password)}</b></p><p>You will be asked to choose your own password the first time you sign in.</p><p>MYSCHOOL<br>info@myschool.co.tz</p>`
    );

    res.status(201).json({
      message: "School and admin created",
      email_sent,
      school: { id: result.school.id, school_name: result.school.school_name, demo_start, demo_end },
      admin: { id: result.user.id, email: result.user.email },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not create the school. Please try again." });
  }
});

router.patch("/schools/:id/status", async (req, res) => {
  try {
    const status = String(req.body.status || "").toUpperCase();
    if (!SCHOOL_STATUSES.includes(status)) return res.status(400).json({ message: "Status must be DEMO, ACTIVE or INACTIVE." });
    const school = await School.findByPk(req.params.id);
    if (!school) return res.status(404).json({ message: "School not found" });
    const upd = { status };
    if (status === "DEMO" && req.body.demo_end) {
      const d = String(req.body.demo_end);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d))) return res.status(400).json({ message: "Choose a valid last day for the demo." });
      upd.demo_end = d;
      if (!school.demo_start) upd.demo_start = todayEAT();
    }
    await school.update(upd);
    invalidateSchoolStatus(school.id); // take effect at once, not after the 30s cache
    res.status(200).json({ school: { id: school.id, school_name: school.school_name, status: school.status, demo_start: ymd(school.demo_start), demo_end: ymd(school.demo_end) } });
  } catch (error) {
    res.status(500).json({ message: "Failed to update the school status" });
  }
});

router.get("/demo-requests", async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = String(req.query.status).toUpperCase();
    const rows = await db.demo_request.findAll({ where, order: [["createdAt", "DESC"]], limit: 500 });
    res.status(200).json({ requests: rows });
  } catch (error) {
    res.status(500).json({ message: "Failed to load demo requests" });
  }
});

router.patch("/demo-requests/:id", async (req, res) => {
  try {
    const status = String(req.body.status || "").toUpperCase();
    if (!["NEW", "CONTACTED", "DEMO_DONE", "CLOSED"].includes(status)) return res.status(400).json({ message: "Invalid status" });
    const row = await db.demo_request.findByPk(req.params.id);
    if (!row) return res.status(404).json({ message: "Not found" });
    await row.update({ status });
    res.status(200).json({ request: row });
  } catch (error) {
    res.status(500).json({ message: "Failed to update" });
  }
});

// Remove a demo request (a school already created from it is not touched).
router.delete("/demo-requests/:id", async (req, res) => {
  try {
    const row = await db.demo_request.findByPk(req.params.id);
    if (!row) return res.status(404).json({ message: "Not found" });
    await row.destroy();
    res.status(200).json({ message: "Demo request deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete the demo request" });
  }
});

module.exports = router;
