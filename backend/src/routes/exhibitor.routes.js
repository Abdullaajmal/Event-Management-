const router = require("express").Router({ mergeParams: true });
const { body, param } = require("express-validator");
const { auth, requireRole } = require("../middleware/auth");
const controller = require("../controllers/exhibitor.controller");

// Exhibitor self profile
router.get("/me/profile", auth(true), requireRole("exhibitor", "admin"), controller.getMyProfile);
router.put(
    "/me/profile",
    auth(true),
    requireRole("exhibitor", "admin"),
    [body("companyName").optional().isString()],
    controller.upsertMyProfile
);

// Apply to expo (exhibitor)
router.post(
    "/apply",
    auth(true),
    requireRole("exhibitor", "admin"),
    [body("expoId").isMongoId(), body("companyName").notEmpty()],
    controller.applyForExpo
);

// Organizer views applications and sets status
router.get(
    "/:expoId/applications",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId()],
    controller.listApplications
);

router.post(
    "/:expoId/applications/:id/status",
    auth(true),
    requireRole("organizer", "admin"),
    [param("expoId").isMongoId(), param("id").isMongoId(), body("status").isIn(["approved", "rejected", "pending"])],
    controller.setApplicationStatus
);

module.exports = router;








