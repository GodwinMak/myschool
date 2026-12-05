const express = require("express");
const { Op } = require("sequelize");
const { authenticateToken, invalidateUserStatus } = require("../../middleware/auth");
const db = require("../../models");
const { deleteUserDeep } = require("../../utils/deleteUser");
const { loadAccess, inScope } = require("../../utils/teacherAccess");

const router = express.Router();
const User = db.user;
const School = db.school;

const SYSTEM_ROLES = ["SYSTEM ADMIN", "SYSTEM_ADMIN"];
const isSystem = (user) => !!user && SYSTEM_ROLES.includes(user.role);
const isSchoolAdmin = (user) => !!user && user.role === "ADMIN" && !!user.school_id;
const SCHOOL_USER_ROLES = ["TEACHER", "PARENT", "STUDENT"];

// Get current user profile
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] }
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user", error: err.message });
  }
});

// A user edits their own profile: name, phone, gender. Email, role and school are not theirs to change.
const cleanName = (v, label, required) => {
  const t = String(v ?? "").trim().replace(/\s+/g, " ");
  if (!t && required) throw Object.assign(new Error(`${label} is required`), { status: 400 });
  if (t.length > 50) throw Object.assign(new Error(`${label} is too long (max 50)`), { status: 400 });
  return t || null;
};
router.patch("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const b = req.body || {};
    const patch = {};
    if (b.first_name !== undefined) patch.first_name = cleanName(b.first_name, "First name", true);
    if (b.last_name !== undefined) patch.last_name = cleanName(b.last_name, "Last name", true);
    if (b.middle_name !== undefined) patch.middle_name = cleanName(b.middle_name, "Middle name", false);
    if (b.phone !== undefined) {
      const ph = String(b.phone ?? "").replace(/[\s-]/g, "");
      if (ph && !/^\+?\d{7,15}$/.test(ph)) return res.status(400).json({ message: "Enter a valid phone number" });
      patch.phone = ph || null;
    }
    if (b.gender !== undefined) {
      const g = String(b.gender || "").toUpperCase();
      if (g && !["MALE", "FEMALE"].includes(g)) return res.status(400).json({ message: "Gender must be male or female" });
      if (g) patch.gender = g;
    }
    if (!Object.keys(patch).length) return res.status(400).json({ message: "Nothing to save" });
    await user.update(patch);
    const { password, ...safe } = user.toJSON();
    res.json({ message: "Profile updated", user: safe });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.status ? err.message : "Failed to update profile" });
  }
});

// Change my own password: the current one is required.
router.patch("/me/password", authenticateToken, async (req, res) => {
  try {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) return res.status(400).json({ message: "Enter your current and new password" });
    if (String(new_password).length < 8) return res.status(400).json({ message: "The new password must be at least 8 characters" });
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const bcrypt = require("bcrypt");
    if (!(await bcrypt.compare(String(current_password), user.password))) return res.status(400).json({ message: "Your current password is wrong", code: "WRONG_PASSWORD" });
    await user.update({ password: await bcrypt.hash(String(new_password), 10), must_change_password: false });
    res.json({ message: "Password changed" });
  } catch (err) {
    res.status(500).json({ message: "Failed to change password" });
  }
});

// Who may act on a target user:
//  - system admin: school admins only (teachers, parents and students belong to the school)
//  - school admin: users of their own school, but not other admins
// Returns an error response object or null when allowed.
const checkCanManage = (actor, target) => {
  if (isSystem(actor)) {
    return target.role === "ADMIN" ? null : { status: 403, message: "System admins manage school admins only" };
  }
  if (!isSchoolAdmin(actor)) return { status: 403, message: "Forbidden" };
  if (String(target.school_id) !== String(actor.school_id)) return { status: 404, message: "User not found" };
  if (target.role === "ADMIN") return { status: 403, message: "Only a system admin can manage a school admin" };
  return null;
};

// List users.
//  System admin: the administrators of every school (no teachers, parents or students).
//                Filters: school_id, status=active|inactive, q (name/email/username/phone).
//  School admin: own school only, teachers/parents/students.
router.get("/", authenticateToken, async (req, res) => {
  const actor = req.user;
  const isTeacher = !!actor && actor.role === "TEACHER" && !!actor.school_id;
  if (!isSystem(actor) && !isSchoolAdmin(actor) && !isTeacher) return res.status(403).json({ message: "Forbidden" });
  try {
    // Teachers only look: head, academic and discipline teachers see everybody in the school,
    // other teachers only the students of their own classes (and no downloads).
    const access = isTeacher ? await loadAccess(req) : null;
    if (isTeacher && req.query.download) return res.status(403).json({ message: "Forbidden" });
    let { page = 1, limit = 10, role, download, school_id, status, q } = req.query;
    page = Math.max(parseInt(page) || 1, 1);
    limit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);

    const allowedRoles = isSystem(actor) ? ["ADMIN"] : access && !access.staff ? ["STUDENT", "PARENT"] : SCHOOL_USER_ROLES;
    const where = { role: allowedRoles.filter((r) => !role || r === role) };
    if (role && !allowedRoles.includes(role)) where.role = []; // asked for a role they may not see

    if (isSystem(actor)) {
      if (school_id) where.school_id = school_id;
    } else {
      where.school_id = actor.school_id; // from the token, never from the query
    }
    if (access && !access.staff) {
      const hist = access.scope.length ? await db.student_class_history.findAll({ where: { status: "CURRENT", class_level_id: [...new Set(access.scope.map((x) => x.class_level_id))] } }) : [];
      const mine = hist.filter((h) => inScope(access, h.class_level_id, h.sub_class_level_id || null)).map((h) => h.student_id);
      const studs = mine.length ? await db.student.findAll({ where: { id: mine }, attributes: ["user_id", "parent_id"] }) : [];
      // their students, and the parents of those students
      const parentIds = [...new Set(studs.map((x) => x.parent_id).filter(Boolean))];
      const parents = parentIds.length ? await db.parent.findAll({ where: { id: parentIds }, attributes: ["user_id"] }) : [];
      where.id = [...studs.map((x) => x.user_id), ...parents.map((x) => x.user_id)];
    } else if (access) {
      where.id = { [Op.ne]: actor.id }; // head / academic / discipline teachers do not list themselves
    }
    if (status === "active") where.status = true;
    if (status === "inactive") where.status = false;
    if (q && String(q).trim()) {
      // every word typed must match something (so "Asha Mushi" finds first name + last name)
      const words = String(q).trim().split(/\s+/).slice(0, 5);
      const byAdm = !isSystem(actor) ? await db.student.findAll({ where: { school_id: actor.school_id, admission_no: { [Op.like]: `%${words.join(" ")}%` } }, attributes: ["user_id"] }) : [];
      const perWord = words.map((w) => {
        const like = { [Op.like]: `%${w}%` };
        return { [Op.or]: [{ first_name: like }, { middle_name: like }, { last_name: like }, { username: like }, { email: like }, { phone: like }] };
      });
      const admIds = byAdm.map((x) => x.user_id).filter(Boolean);
      where[Op.and] = [admIds.length ? { [Op.or]: [{ [Op.and]: perWord }, { id: admIds }] } : { [Op.and]: perWord }];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ["password"] },
      include: [
        {
          model: School,
          attributes: ["id", "school_name", "region", "district"]
        }
      ],
      offset: (page - 1) * limit,
      limit,
      order: [["createdAt", "DESC"]]
    });

    // Excel download
    if (download === "excel") {
      const ExcelJS = require("exceljs");
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Users");
      worksheet.columns = [
        { header: "ID", key: "id", width: 36 },
        { header: "Name", key: "name", width: 30 },
        { header: "Email", key: "email", width: 30 },
        { header: "Role", key: "role", width: 12 },
        { header: "Gender", key: "gender", width: 10 },
        { header: "School", key: "school", width: 24 },
        { header: "Status", key: "status", width: 10 },
      ];
      users.forEach(u => {
        worksheet.addRow({
          id: u.id,
          name: [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" "),
          email: u.email || "-",
          role: u.role,
          gender: u.gender,
          school: u.school ? u.school.school_name : "-",
          status: u.status ? "Active" : "Inactive"
        });
      });
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=users.xlsx");
      await workbook.xlsx.write(res);
      return res.end();
    }

    // students also say whether they are day scholars or boarders
    const ids = users.filter((u) => u.role === "STUDENT").map((u) => u.id);
    const profiles = ids.length ? await db.student.findAll({ where: { user_id: ids }, attributes: ["user_id", "residence"] }) : [];
    const residenceOf = Object.fromEntries(profiles.map((p) => [p.user_id, p.residence]));
    const out = users.map((u) => (u.role === "STUDENT" ? { ...u.toJSON(), residence: residenceOf[u.id] || "DAY" } : u));

    res.json({
      users: out,
      total: count,
      page,
      totalPages: Math.ceil(count / limit)
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
});

// Delete user by id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const denied = checkCanManage(req.user, user);
    if (denied) return res.status(denied.status).json({ message: denied.message });

    await deleteUserDeep(user);
    invalidateUserStatus(id);
    res.json({ message: "User deleted" });
  } catch (err) {
    if (err.status && err.code) return res.status(err.status).json({ code: err.code, message: err.message });
    if (err.name === "SequelizeForeignKeyConstraintError") {
      return res.status(409).json({
        code: "HAS_RELATED_RECORDS",
        message: `This user still has records attached${err.table ? ` in "${err.table}"` : ""} and cannot be deleted. Deactivate the account instead.`,
        detail: err.parent?.sqlMessage || err.message
      });
    }
    console.error("DELETE /api/user/:id failed:", err);
    res.status(500).json({ message: `Failed to delete user: ${err.message}`, error: err.message });
  }
});

router.patch("/:id/status", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (typeof req.body.status !== "boolean" && !["true", "false"].includes(String(req.body.status))) {
      return res.status(400).json({ message: "status must be true or false" });
    }
    const status = req.body.status === true || req.body.status === "true";
    if (String(id) === String(req.user.id) && !status) {
      return res.status(400).json({ message: "You cannot deactivate your own account" });
    }
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const denied = checkCanManage(req.user, user);
    if (denied) return res.status(denied.status).json({ message: denied.message });

    await user.update({ status });
    invalidateUserStatus(id); // takes effect on the very next request
    const { password, ...safe } = user.toJSON();
    res.json({ message: "User status updated", user: safe });
  } catch (err) {
    res.status(500).json({ message: "Failed to update status", error: err.message });
  }
});

module.exports = router;
