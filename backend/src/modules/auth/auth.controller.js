const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const ApiError = require("../../utils/ApiError");
const authService = require("./auth.service");

function validateLoginBody(body) {
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = String(body.role || "admin").toLowerCase();

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  return { email, password, role };
}

const loginAdmin = asyncHandler(async (req, res) => {
  const credentials = validateLoginBody({ ...req.body, role: "admin" });
  const user = await authService.loginAdmin(credentials);
  const token = authService.signToken({
    userId: user._id.toString(),
    kind: "admin",
    role: user.role || "admin",
  });

  authService.setAuthCookie(res, token);

  sendSuccess(res, {
    message: "Login successful",
    data: { user },
  });
});

const loginStaff = asyncHandler(async (req, res) => {
  const credentials = validateLoginBody(req.body);
  const user = await authService.loginStaff(credentials);
  const kind = user.kind;
  const token = authService.signToken({
    userId: user._id.toString(),
    kind,
    role: user.role,
  });

  authService.setAuthCookie(res, token);

  sendSuccess(res, {
    message: "Login successful",
    data: { user },
  });
});

const staffMe = asyncHandler(async (req, res) => {
  const user = await authService.getStaffProfile(req.user._id, req.authKind);
  sendSuccess(res, { data: { user } });
});

const adminMe = staffMe;

const logoutAdmin = asyncHandler(async (_req, res) => {
  authService.clearAuthCookie(res);
  sendSuccess(res, { message: "Logged out" });
});

const logoutStaff = logoutAdmin;

const loginStudent = asyncHandler(async (req, res) => {
  const credentials = validateLoginBody({ ...req.body, role: "student" });
  const user = await authService.loginStudent(credentials);
  const token = authService.signToken({
    userId: user._id.toString(),
    kind: "student",
    role: "student",
  });

  authService.setStudentCookie(res, token);

  sendSuccess(res, {
    message: "Login successful",
    data: { user },
  });
});

const studentMe = asyncHandler(async (req, res) => {
  const user = await authService.getStudentProfile(req.user._id);
  sendSuccess(res, { data: { user } });
});

const logoutStudent = asyncHandler(async (_req, res) => {
  authService.clearStudentCookie(res);
  sendSuccess(res, { message: "Logged out" });
});

module.exports = {
  loginAdmin,
  loginStaff,
  loginStudent,
  adminMe,
  staffMe,
  studentMe,
  logoutAdmin,
  logoutStaff,
  logoutStudent,
};
