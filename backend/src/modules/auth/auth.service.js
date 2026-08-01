const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const env = require("../../config/env");
const ApiError = require("../../utils/ApiError");
const Admin = require("../admins/admin.model");
const Teacher = require("../teachers/teacher.model");
const Student = require("../students/student.model");

const AUTH_COOKIE = "edumanager_admin_token";
const STUDENT_COOKIE = "edumanager_student_token";
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE_MS,
  };
}

function clearCookieOptions() {
  const { maxAge: _maxAge, ...options } = cookieOptions();
  return options;
}

function signToken({ userId, kind, role }) {
  return jwt.sign({ sub: userId, kind, role }, env.jwtSecret(), {
    expiresIn: "7d",
  });
}

function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, cookieOptions());
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, clearCookieOptions());
}

function setStudentCookie(res, token) {
  res.cookie(STUDENT_COOKIE, token, cookieOptions());
}

function clearStudentCookie(res) {
  res.clearCookie(STUDENT_COOKIE, clearCookieOptions());
}

function getTokenFromRequest(req) {
  return req.cookies?.[AUTH_COOKIE] || null;
}

function getStudentTokenFromRequest(req) {
  return req.cookies?.[STUDENT_COOKIE] || null;
}

function hashLegacyStudentPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

function isBcryptHash(value) {
  return /^\$2[aby]\$\d{2}\$/.test(String(value || ""));
}

async function hashStudentPassword(password) {
  return bcrypt.hash(String(password), 12);
}

function toStudentUser(doc) {
  const obj = doc.toJSON ? doc.toJSON() : doc;
  return {
    ...obj,
    kind: "student",
    role: "student",
    name: `${obj.firstName || ""} ${obj.lastName || ""}`.trim(),
  };
}

function toStaffUser(doc, kind) {
  const obj = doc.toJSON ? doc.toJSON() : doc;
  return {
    ...obj,
    kind,
    role: kind === "admin" ? obj.role || "admin" : "teacher",
    permissions:
      kind === "admin"
        ? undefined
        : obj.permissions || {
            dashboard: true,
            attendance: true,
            exams: true,
          },
  };
}

async function loginAdmin({ email, password }) {
  const user = await Admin.findOne({ email: email.toLowerCase() }).select("+passwordHash");

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  return toStaffUser(user, "admin");
}

async function loginTeacher({ email, password }) {
  const user = await Teacher.findOne({ email: email.toLowerCase() }).select("+passwordHash");

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.passwordHash) {
    throw new ApiError(401, "This teacher has no login password set. Ask admin to reset it.");
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  return toStaffUser(user, "teacher");
}

async function loginStaff({ email, password, role }) {
  const normalizedRole = String(role || "").toLowerCase();
  const normalizedEmail = String(email || "").toLowerCase().trim();

  // Prefer the selected role, then fall back so users aren't blocked by the wrong tab.
  if (normalizedRole === "teacher") {
    try {
      return await loginTeacher({ email: normalizedEmail, password });
    } catch (err) {
      try {
        return await loginAdmin({ email: normalizedEmail, password });
      } catch {
        throw err;
      }
    }
  }

  if (normalizedRole === "admin") {
    try {
      return await loginAdmin({ email: normalizedEmail, password });
    } catch (err) {
      try {
        return await loginTeacher({ email: normalizedEmail, password });
      } catch {
        throw err;
      }
    }
  }

  // No role / unknown: try both
  try {
    return await loginAdmin({ email: normalizedEmail, password });
  } catch {
    return loginTeacher({ email: normalizedEmail, password });
  }
}

async function getAdminProfile(userId) {
  const user = await Admin.findById(userId);
  if (!user) throw new ApiError(401, "Unauthorized");
  return toStaffUser(user, "admin");
}

async function getTeacherProfile(userId) {
  const user = await Teacher.findById(userId);
  if (!user || !user.isActive) throw new ApiError(401, "Unauthorized");
  return toStaffUser(user, "teacher");
}

async function getStaffProfile(userId, kind) {
  if (kind === "teacher") return getTeacherProfile(userId);
  return getAdminProfile(userId);
}

async function loginStudent({ email, password }) {
  const normalizedEmail = String(email || "").toLowerCase().trim();
  const student = await Student.findOne({ email: normalizedEmail }).select("+passwordHash");

  if (!student || student.status !== "Active") {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!student.loginEnabled) {
    throw new ApiError(403, "Portal login is disabled. Contact your coaching center.");
  }

  if (!student.passwordHash) {
    throw new ApiError(401, "No password set. Ask admin to enable your portal access.");
  }

  const isLegacyHash = !isBcryptHash(student.passwordHash);
  const isMatch = isLegacyHash
    ? hashLegacyStudentPassword(password) === student.passwordHash
    : await bcrypt.compare(password, student.passwordHash);

  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Upgrade previous SHA-256 hashes after a successful login.
  if (isLegacyHash) {
    student.passwordHash = await hashStudentPassword(password);
    await student.save();
  }

  return toStudentUser(student);
}

async function getStudentProfile(userId) {
  const student = await Student.findById(userId);
  if (!student || student.status !== "Active") {
    throw new ApiError(401, "Unauthorized");
  }
  if (!student.loginEnabled) {
    throw new ApiError(403, "Portal login is disabled");
  }
  return toStudentUser(student);
}

module.exports = {
  AUTH_COOKIE,
  ADMIN_COOKIE: AUTH_COOKIE,
  STUDENT_COOKIE,
  signToken,
  setAuthCookie,
  clearAuthCookie,
  setStudentCookie,
  clearStudentCookie,
  getTokenFromRequest,
  getStudentTokenFromRequest,
  hashStudentPassword,
  hashLegacyStudentPassword,
  loginAdmin,
  loginTeacher,
  loginStaff,
  loginStudent,
  getAdminProfile,
  getTeacherProfile,
  getStaffProfile,
  getStudentProfile,
  toStaffUser,
  toStudentUser,
};
