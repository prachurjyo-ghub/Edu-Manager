const router = require("express").Router();
const controller = require("./notices.controller");
const { requireStaff, requirePermission } = require("../../middlewares/v1/auth.middleware");

router.use(requireStaff, requirePermission("notices"));
router.get("/notices", controller.list);
router.post("/notices", controller.create);
router.get("/notices/:id", controller.getOne);
router.delete("/notices/:id", controller.remove);

module.exports = router;
