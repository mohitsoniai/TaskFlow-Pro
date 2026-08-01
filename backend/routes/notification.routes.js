const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notification.controller");
const authMiddleware = require("../middleware/auth.middleware");

// All notification routes are protected
router.use(authMiddleware.verifyJWT);

router.get("/", notificationController.getNotifications);
router.patch("/:id/read", notificationController.markRead);
router.post("/read-all", notificationController.markAllRead);

module.exports = router;
