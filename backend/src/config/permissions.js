const PERMISSION_KEYS = [
  "dashboard",
  "students",
  "batches",
  "attendance",
  "payments",
  "fees",
  "exams",
  "notices",
];

const PERMISSION_LABELS = {
  dashboard: "Dashboard",
  students: "Students",
  batches: "Batches",
  attendance: "Attendance",
  payments: "Payments",
  fees: "Fees",
  exams: "Exams",
  notices: "Notices",
};

const emptyPermissions = () =>
  Object.fromEntries(PERMISSION_KEYS.map((key) => [key, false]));

const TEACHER_DEFAULTS = {
  ...emptyPermissions(),
  dashboard: true,
  attendance: true,
  exams: true,
};

function resolveTeacherPermissions(overrides = {}) {
  const base = { ...TEACHER_DEFAULTS };

  for (const key of PERMISSION_KEYS) {
    if (typeof overrides[key] === "boolean") {
      base[key] = overrides[key];
    }
  }

  // Teachers can never manage other teachers / admin-only areas
  return base;
}

function hasPermission(user, authKind, permission) {
  if (authKind === "admin") return true;
  if (!permission) return true;
  return Boolean(user?.permissions?.[permission]);
}

module.exports = {
  PERMISSION_KEYS,
  PERMISSION_LABELS,
  emptyPermissions,
  TEACHER_DEFAULTS,
  resolveTeacherPermissions,
  hasPermission,
};
