const router = require("express").Router();
const { body, param } = require("express-validator");
const { auth } = require("../middleware/auth");
const controller = require("../controllers/event.controller");

router.get("/", controller.getEvents);
router.get("/:id", controller.getEventById);

router.post(
    "/",
    auth(true),
    [
        body("title").trim().notEmpty(),
        body("date").isISO8601(),
        body("location").trim().notEmpty(),
        body("capacity").isInt({ min: 1 })
    ],
    controller.createEvent
);

router.put(
    "/:id",
    auth(true),
    [param("id").isMongoId()],
    controller.updateEvent
);

router.delete(
    "/:id",
    auth(true),
    [param("id").isMongoId()],
    controller.deleteEvent
);

module.exports = router;



