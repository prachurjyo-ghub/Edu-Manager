const router = require("express").Router();
const controller = require("./students.controller");
const { requireStaff, requirePermission } = require("../../middlewares/v1/auth.middleware");

router.use(requireStaff, requirePermission("students"));
router.get("/students", controller.list);
router.post("/students", controller.create);
router.get("/students/:id", controller.getOne);
router.patch("/students/:id", controller.update);
router.delete("/students/:id", controller.remove);

module.exports = router;
