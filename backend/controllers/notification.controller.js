const Notification = require("../models/Notification");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");

// Get all notifications for user
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json(new ApiResponse(200, notifications, "Notifications fetched successfully"));
  } catch (error) {
    next(error);
  }
};

// Mark Notification as read
const markRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findById(id);

    if (!notification) {
      throw new ApiError(404, "Notification not found");
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "You are not authorized to access this notification");
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json(new ApiResponse(200, notification, "Notification marked as read"));
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read
const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.status(200).json(new ApiResponse(200, {}, "All notifications marked as read"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markRead,
  markAllRead,
};
