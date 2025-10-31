const router = require("express").Router();
const { body } = require("express-validator");
const { auth } = require("../middleware/auth");
const controller = require("../controllers/auth.controller");

router.post(
    "/register",
    [
        body("name").trim().notEmpty(),
        body("email").isEmail().normalizeEmail(),
        body("password").isLength({ min: 6 }),
        body("role").optional().isIn(["admin", "organizer", "exhibitor", "attendee"]) 
    ],
    controller.register
);

router.post(
    "/login",
    [
        body("email").isEmail().normalizeEmail(),
        body("password").isLength({ min: 6 })
    ],
    controller.login
);

router.get("/me", auth(true), controller.me);

router.post(
    "/forgot-password",
    [body("email").isEmail().normalizeEmail()],
    controller.requestPasswordReset
);

router.post(
    "/reset-password",
    [body("token").isString().notEmpty(), body("password").isLength({ min: 6 })],
    controller.resetPassword
);

router.post(
    "/change-password",
    auth(true),
    [body("currentPassword").isLength({ min: 6 }), body("newPassword").isLength({ min: 6 })],
    controller.changePassword
);

module.exports = router;


