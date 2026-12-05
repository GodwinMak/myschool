const db = require("../../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../../utils/sendEmail");
const { issueResetToken, consumeResetToken, buildResetLink } = require("../../utils/resetToken");

const SYSTEM_ROLES = ["SYSTEM ADMIN", "SYSTEM_ADMIN"];
const SCHOOL_ROLES_ADMIN_MAY_CREATE = ["TEACHER", "PARENT", "STUDENT"];
const withoutPassword = (record) => {
  const { password, ...safe } = record.toJSON ? record.toJSON() : record;
  return safe;
};

const User = db.user;
const SYSTEM_ADMIN = db.system_admin;
const Admin = db.admin;
const Teacher = db.teacher;
const Parent = db.parent;
const Student = db.student;
const Token = db.token;
const sequelize = db.sequelize;

// Map roles to their respective models and additional data logic
const ROLE_MODELS = {
  ADMIN: Admin,
  TEACHER: Teacher,
  PARENT: Parent,
  STUDENT: Student
};

const createTokenPair = (payload) => {
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });
  const refreshToken = jwt.sign(payload, process.env.REFRESH_SECRET, { expiresIn: "7d" });
  return { accessToken, refreshToken };
};

exports.register = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { email, password, role, first_name, last_name, send_credentials, ...otherData } = req.body;
    const username = `${first_name} ${last_name}`;

    // Registration is no longer public. The caller's token decides who may create what,
    // and for school admins also which school: school_id in the body is overwritten.
    const actor = req.user;
    const actorIsSystem = !!actor && SYSTEM_ROLES.includes(actor.role);
    const actorIsSchoolAdmin = !!actor && actor.role === "ADMIN" && !!actor.school_id;
    if (!actorIsSystem && !(actorIsSchoolAdmin && SCHOOL_ROLES_ADMIN_MAY_CREATE.includes(role))) {
      await t.rollback();
      return res.status(403).json({ message: "You are not allowed to create this kind of account" });
    }
    if (!actorIsSystem) otherData.school_id = actor.school_id;
    if (!password) {
      await t.rollback();
      return res.status(400).json({ message: "Password is required" });
    }
    delete otherData.status; // activation is controlled by admins, not by the request body
    delete otherData.id;

    const existingUser = await User.findOne({ where: { email: email } });
    if (existingUser) {
      await t.rollback();
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      first_name,
      last_name,
      role,
      ...otherData
    }, { transaction: t });

    const RoleModel = ROLE_MODELS[role];
    console.log(RoleModel, role);
    if (!RoleModel) throw new Error("Invalid Role");

    const rolePayload = { user_id: newUser.id };
    if (role === "STUDENT") {
      Object.assign(rolePayload, {
        parent_id: otherData.parent_id,
        admission_no: otherData.admission_no,
        date_of_birth: otherData.date_of_birth,
        class_level_id: otherData.class_level_id
      });
    }
    await RoleModel.create(rolePayload, { transaction: t });

    if (send_credentials && role === "ADMIN") {
      const resetToken = await issueResetToken(newUser.id, { transaction: t });
      const emailBody = [
        "Your admin account has been created.",
        `Username: ${email}`,
        "Set your password with this one-time link (valid for 24 hours):",
        buildResetLink(email, resetToken)
      ].join("\n");
      await sendEmail(newUser.email, "Admin Credentials", emailBody);
    } else if (["ADMIN", "TEACHER", "PARENT"].includes(role)) {
      const verificationToken = crypto.randomBytes(32).toString("hex");
      await Token.create({ user_id: newUser.id, token: verificationToken }, { transaction: t });

      const verificationURL = `${process.env.BASE_URL}/auth/${newUser.id}/verify/${verificationToken}`;
      await sendEmail(newUser.email, "Email Verification", `Link: ${verificationURL}`);
    }

    await t.commit();
    res.status(201).json({ message: `New ${role} Created Successfully` });
  } catch (error) {
    console.log(error);
    await t.rollback();
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    // One login page for everybody. If the email belongs to a platform (system) admin they are
    // signed in as one; everybody else is a school user. ("portal":"system" still works.)
    const systemPortal = req.body.portal === "system";

    const systemAdmin = await SYSTEM_ADMIN.findOne({ where: { email } });
    if (systemPortal && !systemAdmin) return res.status(401).json({ message: "Invalid credentials" });
    if (systemAdmin) return loginSystemAdmin(req, res);

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    const RoleModel = ROLE_MODELS[user.role];
    const userWithProfile = RoleModel
      ? await User.findOne({
          where: { email },
          include: [
            { model: RoleModel, required: false },
            { model: db.school, required: false,}
          ]
        })
      : user;

  
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.school_id) {
      const school = await db.school.findByPk(user.school_id, { attributes: ["id", "status", "demo_end"] });
      if (school && require("../../utils/demo").demoExpired(school)) {
        return res.status(403).json({ code: "DEMO_EXPIRED", message: require("../../utils/demo").DEMO_ENDED_MESSAGE });
      }
      if (school && school.status === "INACTIVE") {
        return res.status(403).json({
          code: "SCHOOL_INACTIVE",
          message: "This school's account is inactive. Please contact MYSCHOOL support."
        });
      }
    }

    if (process.env.ENFORCE_USER_STATUS === "true" && user.status === false) {
      return res.status(403).json({
        code: "ACCOUNT_DEACTIVATED",
        message: "Your account has been deactivated. Please contact your school administrator."
      });
    }

    const { accessToken, refreshToken } = createTokenPair({
      id: user.id,
      role: user.role,
      school_id: user.school_id || null
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      message: "Login successful",
      token: accessToken,
      must_change_password: !!user.must_change_password,
      user: {
        id: userWithProfile.id,
        username: userWithProfile.username,
        role: userWithProfile.role,
        school: userWithProfile.reg_school,
        profile: userWithProfile.profile
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// Route is protected by authenticateToken + requireSystemAdmin. The very first system admin
// is created from the server with `npm run admin:create` (scripts/create-system-admin.js).
exports.createSystemAdmin = async (req, res) => {
  try {
    const { email, password, username, send_credentials } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const existingAdmin = await SYSTEM_ADMIN.findOne({ where: { email } });
    if (existingAdmin) {
      return res.status(409).json({ message: "System admin with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = await SYSTEM_ADMIN.create({
      username: username || email,
      email,
      password: hashedPassword,
      role: "SYSTEM ADMIN"
    });

    if (send_credentials) {
      const resetToken = await issueResetToken(newAdmin.id);
      const emailBody = [
        "A system admin account has been created for you.",
        `Username: ${email}`,
        "Set your password with this one-time link (valid for 24 hours):",
        buildResetLink(email, resetToken)
      ].join("\n");
      await sendEmail(email, "System Admin Account", emailBody);
    }

    res.status(201).json({ message: "System admin created successfully", admin: withoutPassword(newAdmin) });
  } catch (error) {
    res.status(500).json({ message: "Failed to create system admin", error: error.message });
  }
};

// Public endpoint, but only usable with the one-time token from the emailed link (or issued by
// a system admin's "reset password"). Knowing an email address alone is no longer enough.
exports.changePassword = async (req, res) => {
  try {
    const { email, password, token } = req.body;
    if (!email || !password || !token) {
      return res.status(400).json({ message: "Email, new password and the reset link token are required" });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    // Same answer for "no such account" and "bad token": no account enumeration.
    const invalid = () => res.status(400).json({ message: "This reset link is invalid or has expired" });

    const systemAdmin = await SYSTEM_ADMIN.findOne({ where: { email } });
    const account = systemAdmin || (await User.findOne({ where: { email } }));
    if (!account) return invalid();
    if (!(await consumeResetToken(account.id, token))) return invalid();

    const hashedPassword = await bcrypt.hash(password, 10);
    if (systemAdmin) {
      await systemAdmin.update({ password: hashedPassword, status: true });
    } else {
      await account.update({ password: hashedPassword, must_change_password: false });
    }
    return res.status(200).json({ message: "Password updated" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update password", error: error.message });
  }
};

// Fields an admin may edit. role, school_id and status are deliberately NOT here:
// changing them through a free-form body is how privilege escalation happens.
const UPDATABLE_USER_FIELDS = ["email", "first_name", "middle_name", "last_name", "phone", "gender"];

exports.updateUser = async (req, res) => {
  try {
    const actor = req.user;
    const actorIsSystem = !!actor && SYSTEM_ROLES.includes(actor.role);
    if (!actorIsSystem && !(actor && actor.role === "ADMIN")) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (actorIsSystem && user.role !== "ADMIN") {
      return res.status(403).json({ message: "System admins manage school admins only" });
    }

    if (!actorIsSystem) {
      // School admins: own school only, and not other admins.
      if (String(user.school_id) !== String(actor.school_id)) {
        return res.status(404).json({ message: "User not found" });
      }
      if (user.role === "ADMIN" && user.id !== actor.id) {
        return res.status(403).json({ message: "Only a system admin can edit another school admin" });
      }
    }

    const updates = {};
    for (const field of UPDATABLE_USER_FIELDS) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (updates.email && updates.email !== user.email) {
      const existingUser = await User.findOne({ where: { email: updates.email } });
      if (existingUser) return res.status(409).json({ message: "Email already in use" });
    }

    if (req.body.password) {
      if (String(req.body.password).length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }
      updates.password = await bcrypt.hash(req.body.password, 10);
    }

    await user.update(updates);
    res.status(200).json({ message: "User updated successfully", user: withoutPassword(user) });
  } catch (error) {
    res.status(500).json({ message: "Failed to update user", error: error.message });
  }
};

const loginSystemAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;


    const admin = await SYSTEM_ADMIN.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (admin.status === false) {
      return res.status(403).json({ message: "Account is deactivated" });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const { accessToken, refreshToken } = createTokenPair({
      id: admin.id,
      role: admin.role || "SYSTEM_ADMIN"
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({ message: "Login successful", token: accessToken, admin: { id: admin.id, username: admin.username, role: admin.role } });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// Signed-in user changes their own password (also how a temporary password is replaced).
exports.changeMyPassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }
    if (String(new_password).length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }
    if (new_password === current_password) {
      return res.status(400).json({ message: "Choose a password different from the current one" });
    }
    const account = SYSTEM_ROLES.includes(req.user.role)
      ? await SYSTEM_ADMIN.findByPk(req.user.id)
      : await User.findByPk(req.user.id);
    if (!account || !(await bcrypt.compare(current_password, account.password))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    const hashed = await bcrypt.hash(new_password, 10);
    await account.update(
      SYSTEM_ROLES.includes(req.user.role) ? { password: hashed } : { password: hashed, must_change_password: false }
    );
    return res.status(200).json({ message: "Password updated" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update password" });
  }
};
