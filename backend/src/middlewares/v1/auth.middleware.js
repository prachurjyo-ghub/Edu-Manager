const jwt = require("jsonwebtoken");
const ApiError = require("../../utils/ApiError");
const env = require("../../config/env");
const authService = require("../../modules/auth/auth.service");
const { hasPermission } = require("../../config/permissions");
const Admin = require("../../modules/admins/admin.model");
const Teacher = require("../../modules/teachers/teacher.model");
const Student = require("../../modules/students/student.model");

async function loadStaffFromToken(req) {
  const token = authService.getTokenFromRequest(req);

  if (!token) {
    throw new ApiError(401, "Unauthorized");
  }

  const payload = jwt.verify(token, env.jwtSecret());

  if (payload.kind === "admin") {
    const user = await Admin.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new ApiError(401, "Unauthorized");
    }
    return { user, authKind: "admin" };
  }

  if (payload.kind === "teacher") {
    const user = await Teacher.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new ApiError(401, "Unauthorized");
    }
    return { user, authKind: "teacher" };
  }

  throw new ApiError(401, "Unauthorized");
}

async function requireStaff(req, _res, next) {
  try {
    const { user, authKind } = await loadStaffFromToken(req);
    req.user = user;
    req.authKind = authKind;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      next(new ApiError(401, "Unauthorized"));
      return;
    }
    next(error);
  }
}

async function requireAdmin(req, _res, next) {
  try {
    const { user, authKind } = await loadStaffFromToken(req);
    if (authKind !== "admin") {
      throw new ApiError(403, "Only admin can perform this action");
    }
    req.user = user;
    req.authKind = authKind;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      next(new ApiError(401, "Unauthorized"));
      return;
    }
    next(error);
  }
}

function requirePermission(permission) {
  return (req, _res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(401, "Unauthorized");
      }
      if (!hasPermission(req.user, req.authKind, permission)) {
        throw new ApiError(403, "You do not have permission for this action");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

function requireAnyPermission(...permissions) {
  return (req, _res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(401, "Unauthorized");
      }
      if (req.authKind === "admin") {
        next();
        return;
      }
      const allowed = permissions.some((permission) =>
        hasPermission(req.user, req.authKind, permission),
      );
      if (!allowed) {
        throw new ApiError(403, "You do not have permission for this action");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

async function requireStudent(req, _res, next) {
  try {
    const token = authService.getStudentTokenFromRequest(req);
    if (!token) {
      throw new ApiError(401, "Unauthorized");
    }

    const payload = jwt.verify(token, env.jwtSecret());
    if (payload.kind !== "student") {
      throw new ApiError(401, "Unauthorized");
    }

    const user = await Student.findById(payload.sub);
    if (!user || user.status !== "Active" || !user.loginEnabled) {
      throw new ApiError(401, "Unauthorized");
    }

    req.user = user;
    req.authKind = "student";
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      next(new ApiError(401, "Unauthorized"));
      return;
    }
    next(error);
  }
}

module.exports = {
  requireAdmin,
  requireStaff,
  requireStudent,
  requirePermission,
  requireAnyPermission,
};
