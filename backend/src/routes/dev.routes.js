const router = require("express").Router();
const controller = require("../controllers/dev.controller");

router.get("/seed", controller.seed);

module.exports = router;


