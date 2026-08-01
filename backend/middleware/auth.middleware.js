const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

const verifyJWT = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(401, "Unauthorized request. Access token is missing.");
    }

    const decodedToken = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET || "access_token_secret_123_test"
    );

    const user = await User.findById(decodedToken._id).select("-password -refreshToken");

    if (!user) {
      throw new ApiError(401, "Invalid Access Token. User not found.");
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn(`JWT verification failed: ${error.message}`);
    next(new ApiError(401, error.message || "Invalid Access Token"));
  }
};

const verifyRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Unauthorized. Authentication required."));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access denied. Role '${req.user.role}' is not authorized.`)
      );
    }

    next();
  };
};

module.exports = {
  verifyJWT,
  verifyRoles,
};
