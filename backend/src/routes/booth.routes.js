const router = require("express").Router({ mergeParams: true });
const { body, param } = require("express-validator");
const { auth, requireRole } = require("../middleware/auth");
const controller = require("../controllers/booth.controller");

router.get("/", [param("expoId").isMongoId()], controller.listByExpo);

router.post(
    "/",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId(), body("number").notEmpty()],
    controller.create
);

router.post(
    "/:id/assign",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId(), param("id").isMongoId(), body("userId").isMongoId()],
    controller.assign
);

router.post(
    "/:id/release",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId(), param("id").isMongoId()],
    controller.release
);

module.exports = router;








