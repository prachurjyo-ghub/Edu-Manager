const router = require("express").Router();
const controller = require("./teachers.controller");
const { requireAdmin } = require("../../middlewares/v1/auth.middleware");

router.get("/teachers", requireAdmin, controller.list);
router.get("/teachers/:id", requireAdmin, controller.getOne);
router.post("/teachers", requireAdmin, controller.create);
router.patch("/teachers/:id", requireAdmin, controller.update);
router.delete("/teachers/:id", requireAdmin, controller.remove);

module.exports = router;
