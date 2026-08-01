const express = require("express");
const router = express.Router();
const taskController = require("../controllers/task.controller");
const authMiddleware = require("../middleware/auth.middleware");
const { upload } = require("../services/upload.service");
const validate = require("../middleware/validation.middleware");
const { createTaskRules, updateTaskRules } = require("../validators/task.validator");

// All task routes are protected
router.use(authMiddleware.verifyJWT);

// Dashboard stats route must be defined BEFORE `/:id` to prevent it matching as an ID
router.get("/dashboard", taskController.getDashboardStats);

router.post("/", upload.array("attachments", 10), createTaskRules, validate, taskController.createTask);
router.get("/", taskController.getTasks);
router.get("/:id", taskController.getTaskById);
router.patch("/:id", upload.array("attachments", 10), updateTaskRules, validate, taskController.updateTask);
router.delete("/:id", taskController.deleteTask);
router.post("/:id/restore", taskController.restoreTask);
router.post("/:id/duplicate", taskController.duplicateTask);

// Bulk operations
router.post("/bulk-delete", taskController.bulkDelete);
router.post("/bulk-update-status", taskController.bulkUpdateStatus);

module.exports = router;
