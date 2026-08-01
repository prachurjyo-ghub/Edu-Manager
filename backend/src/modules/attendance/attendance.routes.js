const router = require("express").Router();
const controller = require("./attendance.controller");
const { requireStaff, requirePermission } = require("../../middlewares/v1/auth.middleware");

router.use(requireStaff, requirePermission("attendance"));
router.get("/attendance", controller.getOne);
router.get("/attendances", controller.list);
router.post("/attendance", controller.save);

module.exports = router;
