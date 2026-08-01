const router = require("express").Router();
const authController = require("./auth.controller");
const {
  requireAdmin,
  requireStaff,
  requireStudent,
} = require("../../middlewares/v1/auth.middleware");

router.post("/admin/login", authController.loginAdmin);
router.post("/login", authController.loginStaff);
router.post("/student/login", authController.loginStudent);
router.get("/admin/me", requireAdmin, authController.adminMe);
router.get("/me", requireStaff, authController.staffMe);
router.get("/student/me", requireStudent, authController.studentMe);
router.post("/admin/logout", requireStaff, authController.logoutAdmin);
router.post("/logout", requireStaff, authController.logoutStaff);
router.post("/student/logout", requireStudent, authController.logoutStudent);

module.exports = router;
