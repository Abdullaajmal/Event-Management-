const router = require("express").Router();
const { body, param } = require("express-validator");
const { auth } = require("../middleware/auth");
const controller = require("../controllers/booking.controller");

router.post(
    "/",
    auth(true),
    [
        body("eventId").isMongoId(),
        body("quantity").isInt({ min: 1 })
    ],
    controller.createBooking
);

router.post(
    "/:id/cancel",
    auth(true),
    [param("id").isMongoId()],
    controller.cancelBooking
);

router.get("/me", auth(true), controller.getMyBookings);
router.get("/event/:eventId", auth(true), [param("eventId").isMongoId()], controller.getEventBookings);

module.exports = router;



