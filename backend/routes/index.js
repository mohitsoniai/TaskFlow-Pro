const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const taskRoutes = require("./task.routes");
const projectRoutes = require("./project.routes");
const commentRoutes = require("./comment.routes");
const notificationRoutes = require("./notification.routes");

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/tasks", taskRoutes);
router.use("/projects", projectRoutes);
router.use("/comments", commentRoutes);
router.use("/notifications", notificationRoutes);

module.exports = router;
