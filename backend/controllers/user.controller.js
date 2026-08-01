const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const uploadService = require("../services/upload.service");
const logger = require("../utils/logger");

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password -refreshToken");
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    res.status(200).json(new ApiResponse(200, user, "User profile fetched successfully"));
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;

    // Handle avatar upload if provided
    if (req.file) {
      try {
        const uploadResult = await uploadService.uploadFile(req.file.path, "avatars");
        if (user.avatar && user.avatar.includes("cloudinary")) {
          // Attempt to extract and delete previous avatar
          const parts = user.avatar.split("/");
          const lastPart = parts[parts.length - 1];
          const publicId = lastPart.split(".")[0];
          await uploadService.deleteFile(`avatars/${publicId}`);
        }
        user.avatar = uploadResult.url;
      } catch (err) {
        logger.error(`Avatar upload failed: ${err.message}`);
      }
    }

    await user.save();
    const updatedUser = await User.findById(user._id).select("-password -refreshToken");

    res.status(200).json(new ApiResponse(200, updatedUser, "Profile updated successfully"));
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select("id name email role avatar");
    res.status(200).json(new ApiResponse(200, users, "Users list retrieved successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
};
