const bcrypt = require("bcryptjs");
const ApiError = require("../../utils/ApiError");
const { resolveTeacherPermissions } = require("../../config/permissions");
const Teacher = require("./teacher.model");

function getSearchRegex(value) {
  const normalized = String(value || "").trim().slice(0, 80);
  return normalized ? new RegExp(normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
}

async function nextTeacherId() {
  const count = await Teacher.countDocuments();
  return `TCH-${String(count + 1).padStart(4, "0")}`;
}

async function listTeachers({ status, q } = {}) {
  const filter = {};
  if (status && status !== "all") {
    if (status === "Active") filter.isActive = true;
    else if (status === "Inactive") filter.isActive = false;
    else filter.status = status;
  }
  const searchRegex = getSearchRegex(q);
  if (searchRegex) {
    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { subject: searchRegex },
      { teacherId: searchRegex },
    ];
  }
  return Teacher.find(filter).sort({ createdAt: -1 });
}

async function getTeacher(id) {
  const teacher = await Teacher.findById(id);
  if (!teacher) throw new ApiError(404, "Teacher not found");
  return teacher;
}

async function createTeacher(payload) {
  const email = String(payload.email || "")
    .trim()
    .toLowerCase();
  const password = String(payload.password || "");

  if (!payload.name?.trim()) throw new ApiError(400, "Name is required");
  if (!email) throw new ApiError(400, "Email is required for staff login");
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const existing = await Teacher.findOne({ email });
  if (existing) throw new ApiError(409, "A teacher with this email already exists");

  const teacherId = payload.teacherId || (await nextTeacherId());
  const passwordHash = await bcrypt.hash(password, 10);
  const permissions = resolveTeacherPermissions(payload.permissions || {});

  return Teacher.create({
    teacherId,
    name: payload.name.trim(),
    dob: payload.dob || "",
    gender: payload.gender || "",
    phone: payload.phone || "",
    email,
    passwordHash,
    address: payload.address || "",
    subject: payload.subject || "",
    qualification: payload.qualification || "",
    experience: payload.experience || "",
    joinDate: payload.joinDate || "",
    salary: Number(payload.salary) || 0,
    username: payload.username || email.split("@")[0],
    status: payload.status || "Active",
    isActive: payload.isActive !== false,
    role: "teacher",
    permissions,
  });
}

async function updateTeacher(id, payload) {
  const teacher = await Teacher.findById(id).select("+passwordHash");
  if (!teacher) throw new ApiError(404, "Teacher not found");

  const fields = [
    "name",
    "dob",
    "gender",
    "phone",
    "address",
    "subject",
    "qualification",
    "experience",
    "joinDate",
    "username",
    "status",
  ];
  fields.forEach((key) => {
    if (payload[key] !== undefined) teacher[key] = payload[key];
  });

  if (payload.email !== undefined) {
    const email = String(payload.email).trim().toLowerCase();
    if (!email) throw new ApiError(400, "Email is required");
    const existing = await Teacher.findOne({ email, _id: { $ne: teacher._id } });
    if (existing) throw new ApiError(409, "A teacher with this email already exists");
    teacher.email = email;
  }

  if (payload.salary !== undefined) teacher.salary = Number(payload.salary) || 0;
  if (payload.isActive !== undefined) {
    teacher.isActive = Boolean(payload.isActive);
    teacher.status = teacher.isActive ? "Active" : "Inactive";
  }
  if (payload.status !== undefined) {
    teacher.status = payload.status;
    teacher.isActive = payload.status === "Active";
  }
  if (payload.permissions !== undefined) {
    teacher.permissions = resolveTeacherPermissions(payload.permissions);
  }
  if (payload.password) {
    if (String(payload.password).length < 6) {
      throw new ApiError(400, "Password must be at least 6 characters");
    }
    teacher.passwordHash = await bcrypt.hash(String(payload.password), 10);
  }

  await teacher.save();
  return Teacher.findById(teacher._id);
}

async function deleteTeacher(id) {
  const teacher = await getTeacher(id);
  await teacher.deleteOne();
  return teacher;
}

module.exports = {
  listTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher,
};
