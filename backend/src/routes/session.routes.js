const router = require("express").Router({ mergeParams: true });
const { body, param } = require("express-validator");
const { auth, requireRole } = require("../middleware/auth");
const controller = require("../controllers/session.controller");

router.get("/", [param("expoId").isMongoId()], controller.listByExpo);

router.post(
    "/",
    auth(true),
    requireRole("organizer", "admin"),
    [
        param("expoId").isMongoId(),
        body("title").notEmpty(),
        body("startTime").isISO8601(),
        body("endTime").isISO8601()
    ],
    controller.create
);

router.put(
    "/:id",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.update
);

router.delete(
    "/:id",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.remove
);

router.post(
    "/:id/register",
    auth(true),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.register
);

router.post(
    "/:id/cancel",
    auth(true),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.cancelRegistration
);

router.post(
    "/:id/bookmark",
    auth(true),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.bookmark
);

router.delete(
    "/:id/bookmark",
    auth(true),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.unbookmark
);

module.exports = router;








