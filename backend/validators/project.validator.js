const { body } = require("express-validator");

const createProjectRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Project name is required")
    .isLength({ max: 50 })
    .withMessage("Project name cannot exceed 50 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
];

const addMemberRules = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address"),
  body("role")
    .optional()
    .trim()
    .isIn(["OWNER", "MEMBER"])
    .withMessage("Role must be OWNER or MEMBER"),
];

module.exports = {
  createProjectRules,
  addMemberRules,
};
