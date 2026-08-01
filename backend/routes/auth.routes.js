const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const { authLimiter } = require("../middleware/rateLimiter.middleware");
const validate = require("../middleware/validation.middleware");
const {
  registerRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
  changePasswordRules,
} = require("../validators/auth.validator");

// Public routes
router.post("/register", authLimiter, registerRules, validate, authController.register);
router.get("/verify-email", authController.verifyEmail);
router.post("/login", authLimiter, loginRules, validate, authController.login);
router.post("/refresh", authController.refreshTokens);
router.post("/forgot-password", forgotPasswordRules, validate, authController.forgotPassword);
router.post("/reset-password", resetPasswordRules, validate, authController.resetPassword);

// Protected routes
router.post("/logout", authMiddleware.verifyJWT, authController.logout);
router.post(
  "/change-password",
  authMiddleware.verifyJWT,
  changePasswordRules,
  validate,
  authController.changePassword
);

module.exports = router;
