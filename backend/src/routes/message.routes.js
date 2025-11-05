const router = require("express").Router({ mergeParams: true });
const { body, param, query } = require("express-validator");
const { auth } = require("../middleware/auth");
const controller = require("../controllers/message.controller");

router.get("/", auth(true), [param("expoId").isMongoId()], controller.list);
router.post(
    "/",
    auth(true),
    [param("expoId").isMongoId(), body("toUser").isMongoId(), body("content").notEmpty()],
    controller.send
);

module.exports = router;








