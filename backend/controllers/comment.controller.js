const Comment = require("../models/Comment");
const Task = require("../models/Task");
const User = require("../models/User");
const Notification = require("../models/Notification");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const logger = require("../utils/logger");

// Helper to notify
const sendNotification = async (req, userId, content, type, link) => {
  try {
    const notification = await Notification.create({
      user: userId,
      content,
      type,
      link,
    });
    const io = req.app.get("io");
    if (io) {
      io.to(userId.toString()).emit("notification", notification);
      io.emit("update-notifications-badge", { userId });
    }
  } catch (error) {
    logger.error(`Notification failed in comments: ${error.message}`);
  }
};

// Add Comment to Task
const addComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;

    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    // Extract mentions (e.g., @email or @name in content)
    // For simplicity, we search for User ids in request body mentions array or parse @mentions
    const mentions = [];
    const mentionRegex = /@([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g;
    let match;
    while ((match = mentionRegex.exec(content)) !== null) {
      const email = match[1];
      const mentionedUser = await User.findOne({ email });
      if (mentionedUser) {
        mentions.push(mentionedUser._id);
      }
    }

    const comment = await Comment.create({
      task: taskId,
      user: req.user._id,
      content,
      mentions,
    });

    // Notify task creator and task assignee (if it's not the comment author)
    const notifyUsers = new Set([task.createdBy.toString()]);
    if (task.assignedTo) {
      notifyUsers.add(task.assignedTo.toString());
    }
    notifyUsers.delete(req.user._id.toString()); // Don't notify self

    for (const userId of notifyUsers) {
      await sendNotification(
        req,
        userId,
        `New comment added on "${task.title}" by ${req.user.name}`,
        "COMMENT_ADDED",
        `/tasks`
      );
    }

    // Notify mentioned users
    for (const mentionId of mentions) {
      if (mentionId.toString() !== req.user._id.toString()) {
        await sendNotification(
          req,
          mentionId,
          `You were mentioned in a comment on "${task.title}" by ${req.user.name}`,
          "COMMENT_ADDED",
          `/tasks`
        );
      }
    }

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "id name email avatar");

    // Socket updates
    const io = req.app.get("io");
    if (io) {
      io.to(taskId).emit("comment-added", populatedComment);
    }

    res.status(201).json(new ApiResponse(201, populatedComment, "Comment added successfully"));
  } catch (error) {
    next(error);
  }
};

// Delete Comment
const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }

    // Only author can delete comment
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      throw new ApiError(403, "You are not authorized to delete this comment");
    }

    await Comment.findByIdAndDelete(id);

    const io = req.app.get("io");
    if (io) {
      io.to(comment.task.toString()).emit("comment-deleted", { commentId: id });
    }

    res.status(200).json(new ApiResponse(200, {}, "Comment deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// Add Reply to Comment
const addReply = async (req, res, next) => {
  try {
    const { id } = req.params; // Comment ID
    const { content } = req.body;

    const comment = await Comment.findById(id);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }

    const reply = {
      user: req.user._id,
      content,
    };

    comment.replies.push(reply);
    await comment.save();

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "id name email avatar")
      .populate("replies.user", "id name email avatar");

    const newReply = populatedComment.replies[populatedComment.replies.length - 1];

    const io = req.app.get("io");
    if (io) {
      io.to(comment.task.toString()).emit("reply-added", { commentId: id, reply: newReply });
    }

    res.status(201).json(new ApiResponse(201, newReply, "Reply added successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addComment,
  deleteComment,
  addReply,
};
