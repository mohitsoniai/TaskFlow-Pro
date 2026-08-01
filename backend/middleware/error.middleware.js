const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  let error = err;

  // Check if error is an instance of ApiError
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || (error.name === "ValidationError" ? 400 : 500);
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, err.errors || [], err.stack);
  }

  // Log error
  logger.error(`${req.method} ${req.url} - Status: ${error.statusCode} - Error: ${error.message}`);
  if (error.statusCode === 500) {
    logger.error(error.stack);
  }

  const response = {
    success: false,
    message: error.message,
    errors: error.errors,
    ...(process.env.NODE_ENV !== "production" ? { stack: error.stack } : {}),
  };

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
