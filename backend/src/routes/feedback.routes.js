const router = require("express").Router({ mergeParams: true });
const { body, param } = require("express-validator");
const { auth, requireRole } = require("../middleware/auth");
const controller = require("../controllers/feedback.controller");

router.post(
    "/",
    auth(true),
    [param("expoId").isMongoId(), body("message").notEmpty(), body("type").optional().isIn(["feedback", "issue", "suggestion"]), body("rating").optional().isInt({ min: 1, max: 5 })],
    controller.submit
);

router.get(
    "/",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId()],
    controller.list
);

module.exports = router;








