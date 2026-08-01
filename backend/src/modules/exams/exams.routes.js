const router = require("express").Router();
const controller = require("./exams.controller");
const { requireStaff, requirePermission } = require("../../middlewares/v1/auth.middleware");

router.use(requireStaff, requirePermission("exams"));
router.get("/exams", controller.list);
router.post("/exams", controller.create);
router.get("/exams/:id", controller.getOne);
router.patch("/exams/:id", controller.update);
router.delete("/exams/:id", controller.remove);
router.get("/exams/:id/results", controller.getResults);
router.post("/exams/:id/results", controller.saveResults);

module.exports = router;
