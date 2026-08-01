const { body } = require("express-validator");

const createTaskRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Task title is required")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters"),
  body("priority")
    .optional()
    .trim()
    .isIn(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    .withMessage("Priority must be LOW, MEDIUM, HIGH, or CRITICAL"),
  body("status")
    .optional()
    .trim()
    .isIn(["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .withMessage("Status must be TODO, IN_PROGRESS, COMPLETED, or CANCELLED"),
  body("dueDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Please provide a valid ISO date for dueDate"),
  body("labels")
    .optional()
    .isArray()
    .withMessage("Labels must be an array of strings"),
  body("assignedTo")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("assignedTo must be a valid Mongo ID"),
  body("project")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("project must be a valid Mongo ID"),
];

const updateTaskRules = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Task title cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters"),
  body("priority")
    .optional()
    .trim()
    .isIn(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    .withMessage("Priority must be LOW, MEDIUM, HIGH, or CRITICAL"),
  body("status")
    .optional()
    .trim()
    .isIn(["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .withMessage("Status must be TODO, IN_PROGRESS, COMPLETED, or CANCELLED"),
  body("dueDate")
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage("Please provide a valid ISO date for dueDate"),
  body("labels")
    .optional()
    .isArray()
    .withMessage("Labels must be an array of strings"),
  body("assignedTo")
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage("assignedTo must be a valid Mongo ID"),
  body("project")
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage("project must be a valid Mongo ID"),
];

module.exports = {
  createTaskRules,
  updateTaskRules,
};
