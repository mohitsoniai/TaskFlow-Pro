const { body } = require("express-validator");

const addCommentRules = [
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Comment content is required")
    .isLength({ max: 1000 })
    .withMessage("Comment cannot exceed 1000 characters"),
];

const addReplyRules = [
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Reply content is required")
    .isLength({ max: 1000 })
    .withMessage("Reply cannot exceed 1000 characters"),
];

module.exports = {
  addCommentRules,
  addReplyRules,
};
