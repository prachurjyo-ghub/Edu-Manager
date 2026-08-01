const bcrypt = require("bcryptjs");
const ApiError = require("../../utils/ApiError");
const Student = require("./student.model");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getSearchRegex(value) {
  const normalized = String(value || "").trim().slice(0, 80);
  return normalized ? new RegExp(escapeRegex(normalized), "i") : null;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

async function nextStudentId() {
  const count = await Student.countDocuments();
  return `STU-${String(count + 1).padStart(4, "0")}`;
}

async function listStudents({ status, batchId, q } = {}) {
  const filter = {};
  if (status && status !== "all") filter.status = status;
  if (batchId) filter.batchId = batchId;
  const searchRegex = getSearchRegex(q);
  if (searchRegex) {
    filter.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { email: searchRegex },
      { guardianEmail: searchRegex },
      { studentId: searchRegex },
      { phone: searchRegex },
    ];
  }
  return Student.find(filter).sort({ createdAt: -1 });
}

async function getStudent(id) {
  const student = await Student.findById(id);
  if (!student) throw new ApiError(404, "Student not found");
  return student;
}

async function createStudent(payload) {
  if (!payload.firstName?.trim()) throw new ApiError(400, "First name is required");

  const guardianEmail = String(payload.guardianEmail || "")
    .trim()
    .toLowerCase();
  if (guardianEmail && !isValidEmail(guardianEmail)) {
    throw new ApiError(400, "Guardian email is invalid");
  }

  const studentId = payload.studentId || (await nextStudentId());
  if (payload.password && String(payload.password).length < 8) {
    throw new ApiError(400, "Student password must be at least 8 characters");
  }
  const doc = {
    studentId,
    firstName: payload.firstName.trim(),
    lastName: payload.lastName || "",
    guardianName: payload.guardianName || "",
    guardianEmail,
    phone: payload.phone || "",
    address: payload.address || "",
    grade: payload.grade || "",
    admissionDate: payload.admissionDate || "",
    batchId: payload.batchId || "",
    batchName: payload.batchName || "",
    monthlyFee: Number(payload.monthlyFee) || 0,
    email: String(payload.email || "").trim().toLowerCase(),
    loginEnabled: Boolean(payload.loginEnabled),
    status: payload.status || "Active",
  };
  if (payload.password) {
    doc.passwordHash = await bcrypt.hash(String(payload.password), 12);
  }
  return Student.create(doc);
}

async function updateStudent(id, payload) {
  const student = await getStudent(id);
  const fields = [
    "firstName",
    "lastName",
    "guardianName",
    "phone",
    "address",
    "grade",
    "admissionDate",
    "batchId",
    "batchName",
    "email",
    "status",
  ];
  fields.forEach((key) => {
    if (payload[key] !== undefined) student[key] = payload[key];
  });

  if (payload.guardianEmail !== undefined) {
    const guardianEmail = String(payload.guardianEmail).trim().toLowerCase();
    if (guardianEmail && !isValidEmail(guardianEmail)) {
      throw new ApiError(400, "Guardian email is invalid");
    }
    student.guardianEmail = guardianEmail;
  }

  if (payload.monthlyFee !== undefined) student.monthlyFee = Number(payload.monthlyFee) || 0;
  if (payload.loginEnabled !== undefined) student.loginEnabled = Boolean(payload.loginEnabled);
  if (payload.password) {
    if (String(payload.password).length < 8) {
      throw new ApiError(400, "Student password must be at least 8 characters");
    }
    student.passwordHash = await bcrypt.hash(String(payload.password), 12);
  }
  await student.save();
  return student;
}

async function deleteStudent(id) {
  const student = await getStudent(id);
  await student.deleteOne();
  return student;
}

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};
