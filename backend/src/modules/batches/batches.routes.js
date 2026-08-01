const router = require("express").Router();
const controller = require("./batches.controller");
const { requireStaff, requirePermission } = require("../../middlewares/v1/auth.middleware");

router.use(requireStaff, requirePermission("batches"));
router.get("/batches", controller.list);
router.post("/batches", controller.create);
router.get("/batches/:id", controller.getOne);
router.patch("/batches/:id", controller.update);
router.delete("/batches/:id", controller.remove);

module.exports = router;
