const express = require("express");
const router = express.Router();
const commentController = require("../controllers/comment.controller");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validation.middleware");
const { addCommentRules, addReplyRules } = require("../validators/comment.validator");

// All comment routes are protected
router.use(authMiddleware.verifyJWT);

router.post("/tasks/:taskId", addCommentRules, validate, commentController.addComment);
router.delete("/:id", commentController.deleteComment);
router.post("/:id/replies", addReplyRules, validate, commentController.addReply);

module.exports = router;
