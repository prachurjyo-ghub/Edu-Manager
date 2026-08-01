export const PERMISSION_KEYS = [
  "dashboard",
  "students",
  "batches",
  "attendance",
  "payments",
  "fees",
  "exams",
  "notices",
];

export const PERMISSION_LABELS = {
  dashboard: "Dashboard",
  students: "Students",
  batches: "Batches",
  attendance: "Attendance",
  payments: "Payments",
  fees: "Fees",
  exams: "Exams",
  notices: "Notices",
};

export const TEACHER_DEFAULTS = {
  dashboard: true,
  students: false,
  batches: false,
  attendance: true,
  payments: false,
  fees: false,
  exams: true,
  notices: false,
};

export function emptyPermissions() {
  return Object.fromEntries(PERMISSION_KEYS.map((key) => [key, false]));
}

export function hasPermission(user, permission) {
  if (!user) return false;
  if (user.kind !== "teacher") return true; // admin
  if (!permission) return true;
  return Boolean(user.permissions?.[permission]);
}
