const router = require("express").Router();
const controller = require("./fees.controller");
const {
  requireStaff,
  requirePermission,
  requireAnyPermission,
} = require("../../middlewares/v1/auth.middleware");

router.get(
  "/fees/summary",
  requireStaff,
  requireAnyPermission("fees", "payments"),
  controller.summary,
);
router.get("/fees", requireStaff, requirePermission("payments"), controller.list);
router.get("/fees/:id", requireStaff, requirePermission("payments"), controller.getOne);
router.post("/fees", requireStaff, requirePermission("payments"), controller.collect);

module.exports = router;
