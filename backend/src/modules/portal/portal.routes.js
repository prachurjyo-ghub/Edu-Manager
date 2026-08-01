const router = require("express").Router();
const portalController = require("./portal.controller");
const { requireStudent } = require("../../middlewares/v1/auth.middleware");

router.use(requireStudent);

router.get("/dashboard", portalController.dashboard);
router.get("/profile", portalController.profile);
router.get("/attendance", portalController.attendance);
router.get("/fees", portalController.fees);
router.get("/results", portalController.results);
router.get("/notices", portalController.notices);
router.post("/change-password", portalController.changePassword);

module.exports = router;
