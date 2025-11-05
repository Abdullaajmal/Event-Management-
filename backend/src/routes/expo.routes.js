const router = require("express").Router();
const { body, param } = require("express-validator");
const { auth, requireRole } = require("../middleware/auth");
const controller = require("../controllers/expo.controller");

router.get("/", controller.list);
router.get("/:id", [param("id").isMongoId()], controller.getById);

router.post(
    "/",
    auth(true),
    requireRole("organizer", "admin"),
    [
        body("title").notEmpty(),
        body("dateStart").isISO8601(),
        body("dateEnd").isISO8601(),
        body("location").notEmpty()
    ],
    controller.create
);

router.put(
    "/:id",
    auth(true),
    requireRole("organizer", "admin"),
    [param("id").isMongoId()],
    controller.update
);

router.delete(
    "/:id",
    auth(true),
    requireRole("organizer", "admin"),
    [param("id").isMongoId()],
    controller.remove
);

module.exports = router;








