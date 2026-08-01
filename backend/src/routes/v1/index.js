const router = require("express").Router();

const healthRoutes = require("./health.routes");
const authRoutes = require("../../modules/auth/auth.routes");
const dashboardRoutes = require("../../modules/dashboard/dashboard.routes");
const teachersRoutes = require("../../modules/teachers/teachers.routes");
const batchesRoutes = require("../../modules/batches/batches.routes");
const studentsRoutes = require("../../modules/students/students.routes");
const attendanceRoutes = require("../../modules/attendance/attendance.routes");
const feesRoutes = require("../../modules/fees/fees.routes");
const examsRoutes = require("../../modules/exams/exams.routes");
const noticesRoutes = require("../../modules/notices/notices.routes");
const portalRoutes = require("../../modules/portal/portal.routes");

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/student", portalRoutes);
router.use("/", dashboardRoutes);
router.use("/", teachersRoutes);
router.use("/", batchesRoutes);
router.use("/", studentsRoutes);
router.use("/", attendanceRoutes);
router.use("/", feesRoutes);
router.use("/", examsRoutes);
router.use("/", noticesRoutes);

module.exports = router;
