const router = require("express").Router();
const controller = require("./dashboard.controller");
const { requireStaff, requirePermission } = require("../../middlewares/v1/auth.middleware");

router.get("/dashboard", requireStaff, requirePermission("dashboard"), controller.getDashboard);

module.exports = router;
