const router = require("express").Router({ mergeParams: true });
const { param } = require("express-validator");
const { auth, requireRole } = require("../middleware/auth");
const controller = require("../controllers/analytics.controller");

router.get(
    "/overview",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId()],
    controller.getOverview
);

module.exports = router;








